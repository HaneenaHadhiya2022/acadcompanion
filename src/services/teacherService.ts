import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "../firebase/config";

// Teachers
export const createTeacherDocument = async (uid: string, email: string, name: string) => {
  try {
    const teacherRef = doc(db, "teachers", uid);
    await setDoc(teacherRef, {
      teacherId: uid,
      email,
      name,
      role: "teacher",
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error creating teacher:", error);
    throw error;
  }
};

export const getTeacherProfile = async (uid: string) => {
  try {
    const docRef = doc(db, "teachers", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error getting teacher:", error);
    throw error;
  }
};

// Students & Seeding (for Teacher UI to interact with)
export const seedMockStudents = async () => {
  try {
    const students = [
      { studentId: "S001", name: "Meera", email: "meera@acadmate.com", role: "student" },
      { studentId: "S002", name: "Ananya", email: "ananya@acadmate.com", role: "student" },
      { studentId: "S003", name: "Rahul", email: "rahul@acadmate.com", role: "student" }
    ];

    for (const student of students) {
      const studentRef = doc(db, "students", student.studentId);
      await setDoc(studentRef, student, { merge: true });
    }
    console.log("Students seeded successfully!");
  } catch (error) {
    console.error("Error seeding students:", error);
  }
};

export const getAllStudents = async () => {
  try {
    const studentsRef = collection(db, "students");
    const snapshot = await getDocs(studentsRef);
    return snapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error getting students:", error);
    return [];
  }
};

// Attendance
export const markAttendance = async (attendanceData: any) => {
  try {
    const docRef = await addDoc(collection(db, "attendance"), {
      ...attendanceData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error marking attendance:", error);
    throw error;
  }
};

export const getTodayAttendanceCount = async () => {
  // A simple count of today's attendance records
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const attendanceRef = collection(db, "attendance");
    const q = query(attendanceRef, where("date", ">=", today.toISOString()));
    const snapshot = await getDocs(q);
    return snapshot.docs.length;
  } catch (error) {
    console.error("Error getting attendance count:", error);
    return 0;
  }
};

// Assignments
export const createAssignment = async (assignmentData: any) => {
  try {
    const newRef = doc(collection(db, "assignments"));
    await setDoc(newRef, {
      ...assignmentData,
      assignmentId: newRef.id,
      createdAt: serverTimestamp()
    });
    return newRef.id;
  } catch (error) {
    console.error("Error creating assignment:", error);
    throw error;
  }
};

export const getAllAssignments = async (teacherId: string) => {
  try {
    const q = query(collection(db, "assignments"), where("createdBy", "==", teacherId), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error getting assignments:", error);
    return [];
  }
};

// Submissions (Backend Logic for requirement 5)
export const submitAssignment = async (submissionData: any) => {
  try {
    const newRef = doc(collection(db, "submissions"));
    await setDoc(newRef, {
      ...submissionData,
      submissionId: newRef.id,
      status: "pending",
      submittedAt: serverTimestamp()
    });
    return newRef.id;
  } catch (error) {
    console.error("Error submitting assignment:", error);
    throw error;
  }
};

export const getPendingSubmissions = async (teacherId: string) => {
  // This is a simplified query; in reality we'd need to join or keep track of assignments belonging to the teacher.
  // We'll fetch all assignments for the teacher, then fetch pending submissions for those assignments.
  try {
    const assignments = await getAllAssignments(teacherId);
    const assignmentIds = assignments.map(a => a.assignmentId);
    if (assignmentIds.length === 0) return [];

    // Note: Firestore 'in' queries are limited to 10 items. For demo purposes we will just fetch all pending and filter.
    const q = query(collection(db, "submissions"), where("status", "==", "pending"));
    const snapshot = await getDocs(q);

    return snapshot.docs
      .map(doc => doc.data())
      .filter(sub => assignmentIds.includes(sub.assignmentId));
  } catch (error) {
    console.error("Error getting pending submissions:", error);
    return [];
  }
};

export const reviewSubmission = async (submissionId: string, status: "accepted" | "declined", feedback: string, teacherId: string) => {
  try {
    const subRef = doc(db, "submissions", submissionId);
    await updateDoc(subRef, {
      status,
      feedback,
      reviewedAt: serverTimestamp(),
      reviewedBy: teacherId
    });
  } catch (error) {
    console.error("Error reviewing submission:", error);
    throw error;
  }
};

// Notifications
export const createNotification = async (teacherId: string, message: string) => {
  try {
    const newRef = doc(collection(db, "notifications"));
    await setDoc(newRef, {
      notificationId: newRef.id,
      teacherId,
      message,
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
};

// Helper for file uploads
export const uploadFileToStorage = async (uri: string, path: string) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    return await getDownloadURL(storageRef);
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
};
