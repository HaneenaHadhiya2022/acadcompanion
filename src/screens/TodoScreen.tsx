import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert
} from "react-native";
import { useState, useEffect } from "react";
import { collection, query, getDocs, orderBy, where } from "firebase/firestore";
import * as DocumentPicker from "expo-document-picker";
import { db } from "../firebase/config";
import { getStudentById } from "../data/mockAcademicData";
import { uploadFileToStorage, submitAssignment, createNotification } from "../services/teacherService";
import { COLORS } from "../ui/colors";
import Screen from "../ui/Screen";
import { Upload } from "lucide-react-native";

type Priority = "High" | "Medium" | "Low";

export default function TodoScreen({ route }: any) {
  const student = getStudentById(route.params.studentId);
  const today = new Date();

  const [firebaseAssignments, setFirebaseAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        // 1. Fetch student's previous submissions
        const subQ = query(collection(db, "submissions"), where("studentId", "==", student.id));
        const subSnap = await getDocs(subQ);
        const submittedIds = subSnap.docs.map((doc) => doc.data().assignmentId);

        // 2. Fetch all assignments
        const q = query(collection(db, "assignments"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            title: doc.data().title || "Untitled",
            subjectCode: doc.data().subject || "General",
            type: "Assignment",
            dueDate: doc.data().dueDate || "N/A",
            createdBy: doc.data().createdBy,
            isFirebase: true
          }))
          .filter((a) => !submittedIds.includes(a.id)); // 3. Filter out submitted ones

        setFirebaseAssignments(fetched);
      } catch (err) {
        console.error("Failed to fetch assignments:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [student.id]);

  const subjectMap = Object.fromEntries(
    student.subjects.map((s) => [s.code, s.name])
  );

  function getPriority(a: any): Priority {
    if (!a.dueDate || a.dueDate === "N/A") return "Low";
    const diffDays =
      (new Date(a.dueDate).getTime() - today.getTime()) /
      (1000 * 60 * 60 * 24);

    if (diffDays < 0) return "High";
    if (diffDays <= 3) return "Medium";
    return "Low";
  }

  const handleUpload = async (task: any) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setUploadingId(task.id);
        
        // Upload to Firebase Storage
        const path = `submissions/${student.id}_${Date.now()}_${file.name}`;
        const fileUrl = await uploadFileToStorage(file.uri, path);
        
        // Submit Assignment
        await submitAssignment({
          assignmentId: task.id,
          studentId: student.id,
          studentName: student.name,
          fileUrl: fileUrl,
          fileName: file.name
        });
        
        // Notify Teacher
        if (task.createdBy) {
          await createNotification(task.createdBy, `${student.name} submitted ${task.title}`);
        }
        
        Alert.alert("Success", "Assignment submitted successfully!");
        
        // Remove from list
        setFirebaseAssignments(prev => prev.filter(a => a.id !== task.id));
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Failed to upload assignment.");
    } finally {
      setUploadingId(null);
    }
  };

  const mockPending = student.assignments
    .filter((a) => a.scoredMarks === undefined)
    .map((a) => ({
      ...a,
      subjectName: subjectMap[a.subjectCode] || a.subjectCode,
      priority: getPriority(a),
      isFirebase: false
    }));

  const firebasePending = firebaseAssignments.map((a) => ({
    ...a,
    subjectName: a.subjectCode,
    priority: getPriority(a),
  }));

  const todoList = [...mockPending, ...firebasePending].sort((a, b) => {
    const order = { High: 0, Medium: 1, Low: 2 };
    return order[a.priority] - order[b.priority];
  });

  return (
      <Screen scroll={true}>

      {/* ================= HEADER ================= */}
      <Text style={styles.title}>To-Do List</Text>
      <Text style={styles.subTitle}>
        Focus on these to avoid losing marks
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <>
          {todoList.length === 0 && (
            <Text style={styles.empty}>
              You’re all caught up 🎉
            </Text>
          )}

          {/* ================= TASKS ================= */}
          {todoList.map((task, index) => (
            <View
              key={task.id || index.toString()}
              style={[
                styles.card,
                task.priority === "High"
                  ? styles.highBorder
                  : task.priority === "Medium"
                  ? styles.mediumBorder
                  : styles.lowBorder,
              ]}
            >
              <Text style={styles.taskTitle}>
                {task.title}
              </Text>

              <Text style={styles.meta}>
                {task.subjectName} · {task.type}
              </Text>

              <View style={styles.row}>
                <Text style={styles.due}>
                  Due {task.dueDate}
                </Text>

                <Text
                  style={[
                    styles.priority,
                    task.priority === "High"
                      ? styles.high
                      : task.priority === "Medium"
                      ? styles.medium
                      : styles.low,
                  ]}
                >
                  {task.priority}
                </Text>
              </View>

              {task.isFirebase && (
                <View style={styles.uploadContainer}>
                  <TouchableOpacity 
                    style={styles.uploadBtn} 
                    onPress={() => handleUpload(task)}
                    disabled={uploadingId === task.id}
                  >
                    {uploadingId === task.id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Upload size={16} color="#fff" style={{ marginRight: 6 }} />
                        <Text style={styles.uploadText}>Upload Submission</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {!task.isFirebase && (
                 <Text style={styles.warning}>
                   Unsubmitted tasks contribute 0 marks.
                 </Text>
              )}
            </View>
          ))}
        </>
      )}
  </Screen>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  subTitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderLeftWidth: 6,
  },
  highBorder: { borderLeftColor: COLORS.danger },
  mediumBorder: { borderLeftColor: COLORS.warning },
  lowBorder: { borderLeftColor: COLORS.success },
  taskTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  meta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    alignItems: "center",
  },
  due: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  priority: {
    fontSize: 12,
    fontWeight: "600",
  },
  high: { color: COLORS.danger },
  medium: { color: COLORS.warning },
  low: { color: COLORS.success },
  warning: {
    marginTop: 8,
    fontSize: 12,
    color: COLORS.warning,
  },
  empty: {
    marginTop: 30,
    fontSize: 14,
    color: COLORS.success,
  },
  uploadContainer: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9"
  },
  uploadBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
  },
  uploadText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  }
});
