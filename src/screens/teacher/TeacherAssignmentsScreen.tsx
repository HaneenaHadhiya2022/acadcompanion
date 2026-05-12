import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { createAssignment, getAllAssignments, uploadFileToStorage } from "../../services/teacherService";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

export default function TeacherAssignmentsScreen({ navigation, route }: any) {
  const { teacherId } = route.params;
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState<any>(null);
  
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    setFetching(true);
    const data = await getAllAssignments(teacherId);
    setAssignments(data);
    setFetching(false);
  };

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFile(result.assets[0]);
      }
    } catch (error) {
      console.error("Error picking file:", error);
    }
  };

  const handleCreateAssignment = async () => {
    if (!title || !subject || !dueDate) {
      Alert.alert("Error", "Title, Subject, and Due Date are required.");
      return;
    }

    setLoading(true);
    try {
      let fileUrl = null;

      if (file) {
        // Upload to Firebase Storage
        const path = `assignments/${teacherId}_${Date.now()}_${file.name}`;
        fileUrl = await uploadFileToStorage(file.uri, path);
      }

      await createAssignment({
        title,
        description,
        subject,
        dueDate,
        createdBy: teacherId,
        attachmentUrl: fileUrl,
        attachmentName: file ? file.name : null
      });

      Alert.alert("Success", "Assignment created successfully!");
      setTitle("");
      setDescription("");
      setSubject("");
      setDueDate("");
      setFile(null);
      loadAssignments();
    } catch (error) {
      Alert.alert("Error", "Failed to create assignment.");
    } finally {
      setLoading(false);
    }
  };

  const renderAssignment = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardSub}>Subject: {item.subject} | Due: {item.dueDate}</Text>
      <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
      {item.attachmentName && (
        <Text style={styles.attachment}>📎 {item.attachmentName}</Text>
      )}
    </View>
  );

  return (
    <Screen scroll={true}>
      <Text style={styles.header}>Create New Assignment</Text>
      
      <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
        <TextInput style={styles.input} placeholder="Subject (e.g. Mathematics)" value={subject} onChangeText={setSubject} />
        <TextInput style={styles.input} placeholder="Due Date (e.g. 2026-05-20)" value={dueDate} onChangeText={setDueDate} />
        <TextInput 
          style={[styles.input, styles.textArea]} 
          placeholder="Description" 
          value={description} 
          onChangeText={setDescription} 
          multiline 
        />
        
        <TouchableOpacity style={styles.fileButton} onPress={handlePickFile}>
          <Text style={styles.fileButtonText}>
            {file ? `Selected: ${file.name}` : "📎 Attach File (Optional)"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.submitButton} 
          onPress={handleCreateAssignment}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Create Assignment</Text>}
        </TouchableOpacity>
      </View>

      <Text style={styles.header}>Your Assignments</Text>
      {fetching ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={assignments}
          keyExtractor={(item, index) => item.assignmentId || index.toString()}
          renderItem={renderAssignment}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={styles.empty}>No assignments created yet.</Text>}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 20, fontWeight: "bold", color: COLORS.textPrimary, marginBottom: 12, marginTop: 10 },
  form: { marginBottom: 20 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.muted,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 14,
  },
  textArea: { height: 80, textAlignVertical: "top" },
  fileButton: {
    backgroundColor: "#E2E8F0",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.muted,
    borderStyle: "dashed"
  },
  fileButtonText: { color: COLORS.textSecondary, fontWeight: "600" },
  submitButton: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 8, alignItems: "center" },
  submitText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  card: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.muted,
    marginBottom: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: COLORS.textPrimary },
  cardSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  cardDesc: { fontSize: 14, color: COLORS.textPrimary, marginTop: 8 },
  attachment: { fontSize: 12, color: COLORS.primary, marginTop: 8, fontStyle: "italic" },
  empty: { color: COLORS.textSecondary, fontStyle: "italic", marginTop: 10 }
});
