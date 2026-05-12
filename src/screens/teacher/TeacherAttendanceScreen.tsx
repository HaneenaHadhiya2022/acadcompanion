import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator } from "react-native";
import { getAllStudents, markAttendance } from "../../services/teacherService";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

export default function TeacherAttendanceScreen({ navigation, route }: any) {
  const { teacherId } = route.params;
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject] = useState("General"); // For simplicity, defaulting to General. Could be a dropdown.
  
  // local state to keep track of marking before submitting
  const [attendanceState, setAttendanceState] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    const data = await getAllStudents();
    setStudents(data);
    
    // Initialize all to "Present" by default
    const initial: Record<string, string> = {};
    data.forEach(s => {
      initial[s.studentId] = "Present";
    });
    setAttendanceState(initial);
    setLoading(false);
  };

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceState(prev => ({ ...prev, [studentId]: status }));
  };

  const submitAttendance = async () => {
    setSubmitting(true);
    const dateStr = new Date().toISOString();
    let successCount = 0;

    try {
      for (const student of students) {
        const status = attendanceState[student.studentId];
        await markAttendance({
          studentId: student.studentId,
          studentName: student.name,
          subject,
          date: dateStr,
          status,
          markedBy: teacherId
        });
        successCount++;
      }
      Alert.alert("Success", `Marked attendance for ${successCount} students.`);
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to submit attendance.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderStudent = ({ item }: { item: any }) => {
    const currentStatus = attendanceState[item.studentId];

    return (
      <View style={styles.studentCard}>
        <Text style={styles.studentName}>{item.name}</Text>
        <Text style={styles.studentId}>{item.studentId}</Text>
        
        <View style={styles.buttonRow}>
          {["Present", "Absent", "Late"].map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusButton, 
                currentStatus === status && { backgroundColor: getStatusColor(status) }
              ]}
              onPress={() => handleStatusChange(item.studentId, status)}
            >
              <Text style={[
                styles.statusText,
                currentStatus === status && { color: "#fff", fontWeight: "bold" }
              ]}>{status}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const getStatusColor = (status: string) => {
    if (status === "Present") return COLORS.success;
    if (status === "Absent") return COLORS.danger;
    if (status === "Late") return COLORS.warning;
    return COLORS.muted;
  };

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>Mark Attendance</Text>
      <Text style={styles.subtitle}>Subject: {subject} | Date: {new Date().toLocaleDateString()}</Text>

      <FlatList
        data={students}
        keyExtractor={(item) => item.studentId}
        renderItem={renderStudent}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <TouchableOpacity 
        style={styles.submitButton} 
        onPress={submitAttendance}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>Submit Attendance</Text>
        )}
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "bold", color: COLORS.textPrimary },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 16 },
  studentCard: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.muted,
  },
  studentName: { fontSize: 16, fontWeight: "600", color: COLORS.textPrimary },
  studentId: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 },
  buttonRow: { flexDirection: "row", justifyContent: "space-between" },
  statusButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.muted,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: "center",
  },
  statusText: { fontSize: 12, color: COLORS.textSecondary },
  submitButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
