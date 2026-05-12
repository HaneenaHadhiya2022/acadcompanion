import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from "react-native";
import { addTimetable, getTimetablesByTeacher, deleteTimetable, TimetableEntry } from "../../services/timetableService";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

export default function TeacherTimetableScreen({ navigation, route }: any) {
  const { teacherId } = route.params;

  const [subjectName, setSubjectName] = useState("");
  const [facultyName, setFacultyName] = useState("");
  const [classroom, setClassroom] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [periodNumber, setPeriodNumber] = useState("");
  const [className, setClassName] = useState("");

  const [timetables, setTimetables] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    loadTimetables();
  }, []);

  const loadTimetables = async () => {
    setFetching(true);
    const data = await getTimetablesByTeacher(teacherId);
    setTimetables(data);
    setFetching(false);
  };

  const handleAddTimetable = async () => {
    if (!subjectName || !dayOfWeek || !startTime || !endTime) {
      Alert.alert("Error", "Please fill in required fields (Subject, Day, Start Time, End Time).");
      return;
    }

    setLoading(true);
    try {
      await addTimetable({
        subjectName,
        facultyName,
        classroom,
        dayOfWeek,
        startTime,
        endTime,
        periodNumber,
        className,
        createdBy: teacherId
      });
      
      Alert.alert("Success", "Timetable added successfully!");
      setSubjectName("");
      setClassroom("");
      setStartTime("");
      setEndTime("");
      setPeriodNumber("");
      setClassName("");
      loadTimetables();
    } catch (error) {
      Alert.alert("Error", "Failed to add timetable.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTimetable(id);
      loadTimetables();
    } catch (error) {
      Alert.alert("Error", "Failed to delete timetable.");
    }
  };

  const renderTimetable = ({ item }: { item: TimetableEntry }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.subjectName}</Text>
        <TouchableOpacity onPress={() => handleDelete(item.timetableId!)}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.cardSub}>{item.dayOfWeek} | {item.startTime} - {item.endTime}</Text>
      <Text style={styles.cardDesc}>Room: {item.classroom || "N/A"} | Class: {item.className || "N/A"}</Text>
    </View>
  );

  return (
    <Screen scroll={true}>
      <Text style={styles.header}>Add Timetable Entry</Text>
      
      <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Subject Name" value={subjectName} onChangeText={setSubjectName} />
        <TextInput style={styles.input} placeholder="Faculty Name" value={facultyName} onChangeText={setFacultyName} />
        <TextInput style={styles.input} placeholder="Day of Week (e.g. Monday)" value={dayOfWeek} onChangeText={setDayOfWeek} />
        
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Start (e.g. 09:00 AM)" value={startTime} onChangeText={setStartTime} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="End (e.g. 10:00 AM)" value={endTime} onChangeText={setEndTime} />
        </View>

        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Classroom" value={classroom} onChangeText={setClassroom} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Class Name" value={className} onChangeText={setClassName} />
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleAddTimetable} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Add Entry</Text>}
        </TouchableOpacity>
      </View>

      <Text style={styles.header}>Your Timetable Entries</Text>
      {fetching ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={timetables}
          keyExtractor={(item) => item.timetableId || Math.random().toString()}
          renderItem={renderTimetable}
          scrollEnabled={false}
          ListEmptyComponent={<Text style={styles.empty}>No entries found.</Text>}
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
  row: { flexDirection: "row", justifyContent: "space-between" },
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
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: COLORS.textPrimary },
  deleteText: { color: COLORS.danger, fontSize: 14, fontWeight: "bold" },
  cardSub: { fontSize: 14, color: COLORS.primary, marginTop: 4, fontWeight: "500" },
  cardDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 8 },
  empty: { color: COLORS.textSecondary, fontStyle: "italic", marginTop: 10 }
});
