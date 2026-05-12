import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform, Alert } from 'react-native';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { getTimetablesByDay } from './timetableService';

// Configure notification behavior when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const requestNotificationPermissions = async () => {
  if (Platform.OS === 'web') return false; // Expo notifications not fully supported on web

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }
    return true;
  } else {
    console.log('Must use physical device for Push Notifications');
    return false;
  }
};

/**
 * Helper to get the attendance percentage from Firestore for a given subject.
 */
const getAttendancePercentage = async (studentId: string, subjectName: string) => {
  try {
    const q = query(
      collection(db, "attendance"), 
      where("studentId", "==", studentId),
      where("subject", "==", subjectName)
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return null; // No records yet
    
    const records = snapshot.docs.map(doc => doc.data());
    const totalClasses = records.length;
    const presentClasses = records.filter(r => r.status === "Present").length;
    
    return (presentClasses / totalClasses) * 100;
  } catch (error) {
    console.error("Error fetching attendance for alert:", error);
    return null;
  }
};

/**
 * Convert "09:00 AM" string to today's Date object
 */
const parseTimeToday = (timeStr: string) => {
  const [time, period] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);
  
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

export const scheduleLowAttendanceAlerts = async (studentId: string) => {
  if (Platform.OS === 'web') return; // Skip scheduling on web

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return;

  // Clear previously scheduled notifications to prevent duplicates
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Determine today's day of week
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const todayName = days[new Date().getDay()];

  // Fetch timetables for today
  const timetables = await getTimetablesByDay(todayName);

  for (const classEntry of timetables) {
    // Check attendance percentage for this subject
    const percentage = await getAttendancePercentage(studentId, classEntry.subjectName);
    
    // Only proceed if percentage is under 75%
    if (percentage !== null && percentage < 75) {
      const classDate = parseTimeToday(classEntry.startTime);
      const notifyTime = new Date(classDate.getTime() - 60 * 60 * 1000); // 1 hour before

      // Only schedule if the class is in the future
      if (notifyTime > new Date()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "⚠️ Attendance Alert",
            body: `You have low attendance (${Math.round(percentage)}%) in ${classEntry.subjectName}. Attend today's class at ${classEntry.startTime} to improve attendance.`,
            sound: true,
          },
          trigger: notifyTime,
        });
        console.log(`Scheduled alert for ${classEntry.subjectName} at ${notifyTime.toLocaleTimeString()}`);
      }
    }
  }
};
