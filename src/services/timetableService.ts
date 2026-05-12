import { addDoc, collection, doc, deleteDoc, getDocs, orderBy, query, serverTimestamp, where } from "firebase/firestore";
import { db } from "../firebase/config";

export interface TimetableEntry {
  timetableId?: string;
  subjectName: string;
  facultyName: string;
  classroom: string;
  dayOfWeek: string;
  startTime: string; // e.g. "09:00 AM"
  endTime: string;   // e.g. "10:00 AM"
  periodNumber: string;
  className: string;
  createdBy: string;
}

export const addTimetable = async (data: TimetableEntry) => {
  try {
    const docRef = await addDoc(collection(db, "timetables"), {
      ...data,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding timetable:", error);
    throw error;
  }
};

export const getTimetablesByTeacher = async (teacherId: string) => {
  try {
    const q = query(collection(db, "timetables"), where("createdBy", "==", teacherId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ timetableId: doc.id, ...doc.data() } as TimetableEntry));
  } catch (error) {
    console.error("Error getting timetables:", error);
    return [];
  }
};

export const getTimetablesByDay = async (dayOfWeek: string) => {
  try {
    const q = query(collection(db, "timetables"), where("dayOfWeek", "==", dayOfWeek));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ timetableId: doc.id, ...doc.data() } as TimetableEntry));
  } catch (error) {
    console.error("Error getting timetables by day:", error);
    return [];
  }
};

export const deleteTimetable = async (timetableId: string) => {
  try {
    const docRef = doc(db, "timetables", timetableId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting timetable:", error);
    throw error;
  }
};
