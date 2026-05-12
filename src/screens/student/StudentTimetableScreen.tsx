import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from "react-native";
import { getTimetablesByDay, TimetableEntry } from "../../services/timetableService";
import { getStudentById } from "../../data/mockAcademicData";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

export default function StudentTimetableScreen({ navigation, route }: any) {
  const { studentId } = route.params;
  const student = getStudentById(studentId);

  const [timetables, setTimetables] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(false);
  
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const todayName = days[new Date().getDay()];
  
  const [selectedDay, setSelectedDay] = useState(todayName);

  useEffect(() => {
    loadTimetables(selectedDay);
  }, [selectedDay]);

  const loadTimetables = async (day: string) => {
    setLoading(true);
    const data = await getTimetablesByDay(day);
    
    // Filter to only show subjects the student is enrolled in
    const studentSubjectNames = student.subjects.map(s => s.name);
    
    // Sort by start time simply (assuming 12h format strings are comparable, or just trust the periodNumber)
    const filtered = data
      .filter(t => studentSubjectNames.includes(t.subjectName))
      .sort((a, b) => parseInt(a.periodNumber || "0") - parseInt(b.periodNumber || "0"));

    setTimetables(filtered);
    setLoading(false);
  };

  const renderTimetable = ({ item }: { item: TimetableEntry }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.periodText}>Period {item.periodNumber}</Text>
        <Text style={styles.timeText}>{item.startTime} - {item.endTime}</Text>
      </View>
      <Text style={styles.subjectText}>{item.subjectName}</Text>
      <Text style={styles.facultyText}>👨‍🏫 {item.facultyName}</Text>
      <Text style={styles.roomText}>📍 Room {item.classroom}</Text>
    </View>
  );

  return (
    <Screen>
      <View style={styles.daySelector}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.dayButton, selectedDay === item && styles.dayButtonActive]}
              onPress={() => setSelectedDay(item)}
            >
              <Text style={[styles.dayText, selectedDay === item && styles.dayTextActive]}>
                {item.slice(0, 3)}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <Text style={styles.header}>
        {selectedDay === todayName ? "Today's Schedule" : `${selectedDay}'s Schedule`}
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={timetables}
          keyExtractor={(item) => item.timetableId || Math.random().toString()}
          renderItem={renderTimetable}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No classes scheduled for {selectedDay}.
            </Text>
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  daySelector: {
    marginBottom: 20,
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.muted,
  },
  dayButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  dayTextActive: {
    color: "#fff",
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  periodText: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.primary,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  subjectText: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  facultyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  roomText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  empty: {
    color: COLORS.textSecondary,
    fontStyle: "italic",
    marginTop: 20,
    textAlign: "center"
  }
});
