import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db, auth } from "../../firebase/config";
import { getAllStudents, getTodayAttendanceCount, getPendingSubmissions, seedMockStudents } from "../../services/teacherService";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

export default function TeacherDashboardScreen({ navigation, route }: any) {
  const { teacherId } = route.params;

  const [studentsCount, setStudentsCount] = useState(0);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We optionally seed the db once so the UI works
    seedMockStudents();
    loadDashboardData();

    // Listen for real-time notifications
    const q = query(
      collection(db, "notifications"),
      where("teacherId", "==", teacherId),
      orderBy("createdAt", "desc")
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [teacherId]);

  const loadDashboardData = async () => {
    try {
      const students = await getAllStudents();
      setStudentsCount(students.length);

      const aCount = await getTodayAttendanceCount();
      setAttendanceCount(aCount);

      const pending = await getPendingSubmissions(teacherId);
      setPendingCount(pending.length);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigation.replace("Login");
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll={true}>
      <View style={styles.header}>
        <Text style={styles.title}>Teacher Dashboard</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{studentsCount}</Text>
          <Text style={styles.statLabel}>Students</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{pendingCount}</Text>
          <Text style={styles.statLabel}>To Review</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{attendanceCount}</Text>
          <Text style={styles.statLabel}>Present Today</Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate("TeacherTimetable", { teacherId })}
        >
          <Text style={styles.actionText}>Manage Timetable</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate("TeacherAttendance", { teacherId })}
        >
          <Text style={styles.actionText}>Mark Attendance</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate("TeacherAssignments", { teacherId })}
        >
          <Text style={styles.actionText}>Manage Assignments</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate("TeacherReview", { teacherId })}
        >
          <Text style={styles.actionText}>Review Submissions</Text>
          {pendingCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{pendingCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Notifications</Text>
      {notifications.length === 0 ? (
        <Text style={styles.noDataText}>No new notifications.</Text>
      ) : (
        notifications.map(notif => (
          <View key={notif.id} style={[styles.notificationCard, !notif.isRead && styles.unreadCard]}>
            <Text style={styles.notificationText}>{notif.message}</Text>
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 16,
  },
  title: { fontSize: 24, fontWeight: "bold", color: COLORS.textPrimary },
  logoutText: { color: COLORS.danger, fontWeight: "600" },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.muted,
  },
  statValue: { fontSize: 22, fontWeight: "bold", color: COLORS.primary },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  actionsContainer: { marginBottom: 24 },
  actionButton: {
    flexDirection: "row",
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "space-between",
  },
  actionText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  badge: {
    backgroundColor: COLORS.danger,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: COLORS.textPrimary, marginBottom: 12 },
  notificationCard: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.muted,
  },
  unreadCard: { borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  notificationText: { fontSize: 14, color: COLORS.textPrimary },
  noDataText: { color: COLORS.textSecondary, fontStyle: "italic" },
});
