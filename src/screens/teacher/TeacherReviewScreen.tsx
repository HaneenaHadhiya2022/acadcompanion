import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from "react-native";
import { getPendingSubmissions, reviewSubmission, createNotification } from "../../services/teacherService";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

export default function TeacherReviewScreen({ navigation, route }: any) {
  const { teacherId } = route.params;

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedbackState, setFeedbackState] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    setLoading(true);
    const data = await getPendingSubmissions(teacherId);
    setSubmissions(data);
    setLoading(false);
  };

  const handleFeedbackChange = (submissionId: string, text: string) => {
    setFeedbackState(prev => ({ ...prev, [submissionId]: text }));
  };

  const handleReview = async (submission: any, status: "accepted" | "declined") => {
    setSubmittingId(submission.submissionId);
    try {
      const feedback = feedbackState[submission.submissionId] || "";
      await reviewSubmission(submission.submissionId, status, feedback, teacherId);

      // Create notification for the teacher (or for the student in a real app, but requirements say teacher notification)
      // Actually requirement 6 says "Automatically create teacher notification when student submission is added".
      // But it's also good to have a record of reviews. For now, we just update the status.
      
      Alert.alert("Success", `Submission ${status} successfully.`);
      loadSubmissions();
    } catch (error) {
      Alert.alert("Error", "Failed to submit review.");
    } finally {
      setSubmittingId(null);
    }
  };

  const renderSubmission = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.studentName}</Text>
      <Text style={styles.cardSub}>Assignment ID: {item.assignmentId}</Text>
      <Text style={styles.content}>Submission: {item.fileUrl || "No file (text only)"}</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Add feedback comment..."
        value={feedbackState[item.submissionId] || ""}
        onChangeText={(text) => handleFeedbackChange(item.submissionId, text)}
        multiline
      />

      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.btn, styles.btnDecline]} 
          onPress={() => handleReview(item, "declined")}
          disabled={submittingId === item.submissionId}
        >
          <Text style={styles.btnText}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.btn, styles.btnAccept]} 
          onPress={() => handleReview(item, "accepted")}
          disabled={submittingId === item.submissionId}
        >
          <Text style={styles.btnText}>Accept</Text>
        </TouchableOpacity>
      </View>
      
      {submittingId === item.submissionId && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 10 }} />}
    </View>
  );

  return (
    <Screen>
      <Text style={styles.header}>Pending Reviews</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={submissions}
          keyExtractor={(item) => item.submissionId}
          renderItem={renderSubmission}
          ListEmptyComponent={<Text style={styles.empty}>No pending submissions to review.</Text>}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 20, fontWeight: "bold", color: COLORS.textPrimary, marginBottom: 16 },
  card: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.muted,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: COLORS.textPrimary },
  cardSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  content: { fontSize: 14, color: COLORS.primary, marginTop: 8, marginBottom: 12, fontStyle: "italic" },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: COLORS.muted,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  actions: { flexDirection: "row", justifyContent: "flex-end" },
  btn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, marginLeft: 10 },
  btnDecline: { backgroundColor: COLORS.danger },
  btnAccept: { backgroundColor: COLORS.success },
  btnText: { color: "#fff", fontWeight: "bold" },
  empty: { color: COLORS.textSecondary, fontStyle: "italic", marginTop: 10 }
});
