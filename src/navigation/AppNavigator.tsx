import { createNativeStackNavigator } from "@react-navigation/native-stack";

/* ================= SCREENS ================= */

import IntroScreen from "../screens/IntroScreen";
import LoginScreen from "../screens/LoginScreen";

import DashboardScreen from "../screens/DashboardScreen";
import AttendanceScreen from "../screens/AttendanceScreen";
import TasksScreen from "../screens/TasksScreen";
import InternalsScreen from "../screens/InternalsScreen";
import ExamsScreen from "../screens/ExamsScreen";
import CompanionScreen from "../screens/CompanionScreen";
import TodoScreen from "../screens/TodoScreen";
import ExamCountdownScreen from "../screens/ExamCountdownScreen";
import RiskDetailsScreen from "../screens/RiskDetailsScreen";
import SubjectRiskScreen from "../screens/SubjectRiskScreen";
import RiskTimelineScreen from "../screens/RiskTimelineScreen";
import StudyFocusScreen from "../screens/StudyFocusScreen";
import ChatbotScreen from "../screens/ChatbotScreen";
import NotesScreen from "../screens/NotesScreen";
import LearningGameScreen from "../screens/LearningGameScreen";
import AITutorScreen from "../screens/AITutorScreen";
import BrainTeasersScreen from "../screens/BrainTeasersScreen";
import TicTacToeScreen from "../screens/games/TicTacToeScreen";
import SudokuScreen from "../screens/games/SudokuScreen";
import ZipScreen from "../screens/games/ZipScreen";

import StudentTimetableScreen from "../screens/student/StudentTimetableScreen";

/* ================= TEACHER SCREENS ================= */
import TeacherLoginScreen from "../screens/teacher/TeacherLoginScreen";
import TeacherDashboardScreen from "../screens/teacher/TeacherDashboardScreen";
import TeacherAttendanceScreen from "../screens/teacher/TeacherAttendanceScreen";
import TeacherAssignmentsScreen from "../screens/teacher/TeacherAssignmentsScreen";
import TeacherReviewScreen from "../screens/teacher/TeacherReviewScreen";
import TeacherTimetableScreen from "../screens/teacher/TeacherTimetableScreen";

/* ================= PARAM TYPES ================= */

export type RootStackParamList = {
  /* Entry flow */
  Intro: undefined;
  Login: undefined;

  /* Core student flow */
  Dashboard: { studentId: string };
  Attendance: { studentId: string };
  Tasks: { studentId: string };
  Internals: { studentId: string };
  Exams: { studentId: string };
  Companion: { studentId: string };
  Todo: { studentId: string };
  ExamCountdown: { studentId: string };
  StudyFocus: { studentId: string };
  Chatbot: { studentId: string };
    AITutor: { studentId: string };

Notes: {
  studentId: string;
  subject?: string;
  module?: string;
  topic?: string;
};
  LearningGame: {
    studentId: string;
    subject?: string;
    module?: string;
    topic?: string;
  };
  /* Risk & analysis */
  RiskDetails: { studentId: string };
  SubjectRisk: { studentId: string };
  RiskTimeline: {
    studentId: string;
    subjectCode: string;
  };

  /* Brain Teasers */
  BrainTeasers: { studentId: string };
  TicTacToe: { studentId: string };
  Sudoku: { studentId: string };
  Zip: { studentId: string };
  StudentTimetable: { studentId: string };

  /* ================= TEACHER FLOW ================= */
  TeacherLogin: undefined;
  TeacherDashboard: { teacherId: string };
  TeacherAttendance: { teacherId: string };
  TeacherAssignments: { teacherId: string };
  TeacherReview: { teacherId: string };
  TeacherTimetable: { teacherId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/* ================= NAVIGATOR ================= */

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Intro"
      screenOptions={{ headerTitleAlign: "center" }}
    >
      {/* ================= ENTRY ================= */}
      <Stack.Screen
        name="Intro"
        component={IntroScreen}
        options={{ headerShown: false }}
      />
<Stack.Screen name="AITutor" component={AITutorScreen} />

      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: "Login" }}
      />

      {/* ================= TEACHER FLOW ================= */}
      <Stack.Screen
        name="TeacherLogin"
        component={TeacherLoginScreen}
        options={{ title: "Teacher Access" }}
      />
      <Stack.Screen
        name="TeacherDashboard"
        component={TeacherDashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TeacherAttendance"
        component={TeacherAttendanceScreen}
        options={{ title: "Mark Attendance" }}
      />
      <Stack.Screen
        name="TeacherAssignments"
        component={TeacherAssignmentsScreen}
        options={{ title: "Manage Assignments" }}
      />
      <Stack.Screen
        name="TeacherReview"
        component={TeacherReviewScreen}
        options={{ title: "Review Submissions" }}
      />
      <Stack.Screen
        name="TeacherTimetable"
        component={TeacherTimetableScreen}
        options={{ title: "Manage Timetable" }}
      />

      {/* ================= CORE FLOW ================= */}
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{ title: "Attendance" }}
      />

      <Stack.Screen
        name="Tasks"
        component={TasksScreen}
        options={{ title: "Tasks" }}
      />

      <Stack.Screen
        name="Internals"
        component={InternalsScreen}
        options={{ title: "Internal Assessment" }}
      />

      <Stack.Screen
        name="Exams"
        component={ExamsScreen}
        options={{ title: "Exams" }}
      />

      <Stack.Screen
        name="Companion"
        component={CompanionScreen}
        options={{ title: "Insights" }}
      />

      <Stack.Screen
        name="Todo"
        component={TodoScreen}
        options={{ title: "To-Do" }}
      />

      <Stack.Screen
        name="ExamCountdown"
        component={ExamCountdownScreen}
        options={{ title: "Exam Countdown" }}
      />

      <Stack.Screen
        name="StudyFocus"
        component={StudyFocusScreen}
        options={{ title: "Study Focus" }}
      />
      <Stack.Screen
        name="StudentTimetable"
        component={StudentTimetableScreen}
        options={{ title: "Timetable & Alerts" }}
      />

      <Stack.Screen
        name="Notes"
        component={NotesScreen}
        options={{ title: "Notes" }}
      />

      <Stack.Screen
        name="LearningGame"
        component={LearningGameScreen}
        options={{ title: "Learning Game" }}
      />

      <Stack.Screen
        name="Chatbot"
        component={ChatbotScreen}
        options={{ title: "AI Query Assistant" }}
      />

      <Stack.Screen
        name="BrainTeasers"
        component={BrainTeasersScreen}
        options={{ title: "Brain Teasers" }}
      />
      
      <Stack.Screen
        name="TicTacToe"
        component={TicTacToeScreen}
        options={{ title: "Tic-Tac-Toe" }}
      />

      <Stack.Screen
        name="Sudoku"
        component={SudokuScreen}
        options={{ title: "Sudoku", headerShown: false }}
      />
      
      <Stack.Screen
        name="Zip"
        component={ZipScreen}
        options={{ title: "Zip", headerShown: false }}
      />

      {/* ================= RISK & INSIGHTS ================= */}
      <Stack.Screen
        name="RiskDetails"
        component={RiskDetailsScreen}
        options={{ title: "Risk Analysis" }}
      />

      <Stack.Screen
        name="SubjectRisk"
        component={SubjectRiskScreen}
        options={{ title: "Subject Risk" }}
      />

      <Stack.Screen
        name="RiskTimeline"
        component={RiskTimelineScreen}
        options={{ title: "Risk Timeline" }}
      />
    </Stack.Navigator>
  );
}
