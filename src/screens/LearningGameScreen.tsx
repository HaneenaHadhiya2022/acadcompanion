import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
} from "react-native";
import { useEffect, useState, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Trophy, Flame, CheckCircle2, XCircle, ArrowRight, ChevronRight, BookOpen, Star } from "lucide-react-native";

import Screen from "../ui/Screen";
import { COLORS } from "../ui/colors";
import { getStudentById } from "../data/mockAcademicData";
import { SUBJECT_SYLLABUS } from "../data/subjectSyllabus";
import { generateQuizFromNote, GeneratedQuestion } from "../logic/quizGenerator";
import { makeNoteKey } from "../utils/noteKey";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

const NOTES_KEY = "STUDENT_NOTES_V2";
const SCORE_KEY = "QUIZ_SCORES_V1";

type AnswerRecord = {
  selected: number;
  correct: number;
};

type Props = NativeStackScreenProps<RootStackParamList, "LearningGame">;

const { width } = Dimensions.get("window");

export default function LearningGameScreen({ route, navigation }: Props) {
  const student = getStudentById(route.params.studentId);

  const [subject, setSubject] = useState<string | null>(route.params.subject ?? null);
  const [module, setModule] = useState<string | null>(route.params.module ?? null);
  const [topic, setTopic] = useState<string | null>(route.params.topic ?? null);
  
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);

  const [selected, setSelected] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const [answers, setAnswers] = useState<Record<number, AnswerRecord>>({});

  const progressAnim = useRef(new Animated.Value(0)).current;

  // Animate progress bar
  useEffect(() => {
    if (questions.length > 0) {
      Animated.timing(progressAnim, {
        toValue: index / questions.length,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [index, questions.length]);

  useEffect(() => {
    async function loadQuiz() {
      if (!subject || !module || !topic) return;

      const raw = await AsyncStorage.getItem(NOTES_KEY);
      if (!raw) {
        setQuestions([]);
        return;
      }

      const notes = JSON.parse(raw);
      const key = makeNoteKey(subject, module, topic);
      const noteText = notes[key]?.text;

      if (!noteText) {
        setQuestions([]);
        return;
      }

      const generated = generateQuizFromNote(noteText);

      setQuestions(generated);
      setIndex(0);
      setScore(0);
      setStreak(0);
      setFinished(false);
      setReviewMode(false);
      setAnswers({});
      setSelected(null);
      setShowAnswer(false);
    }

    loadQuiz();
  }, [subject, module, topic]);

  const current = questions[index] ?? null;

  function answer(i: number) {
    if (!current || showAnswer) return;

    setSelected(i);
    setShowAnswer(true);

    const isCorrect = i === current.answer;

    setAnswers((prev) => ({
      ...prev,
      [index]: {
        selected: i,
        correct: current.answer,
      },
    }));

    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    
    // Animate progress bar to next step or full on last question
    if (index === questions.length - 1) {
       Animated.timing(progressAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }

  function nextQuestion() {
    setSelected(null);
    setShowAnswer(false);

    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  }

  useEffect(() => {
    if (!finished || questions.length === 0) return;

    AsyncStorage.getItem(SCORE_KEY).then((res) => {
      const prev = res ? JSON.parse(res) : {};
      const history = prev[student.id] || [];
      history.push({
        subject, topic,
        score,
        total: questions.length,
        time: Date.now(),
      });
      prev[student.id] = history;
      AsyncStorage.setItem(SCORE_KEY, JSON.stringify(prev));
    });
  }, [finished]);

  const renderHeader = (title: string, subtitle: string) => (
    <View style={styles.header}>
      <View style={styles.headerIconBox}>
        <BookOpen size={24} color={COLORS.primary} />
      </View>
      <View>
        <Text style={styles.headerTitle}>{title}</Text>
        <Text style={styles.headerSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );

  if (!subject)
    return (
      <Screen>
        {renderHeader("Learning Game", "Select a subject to begin")}
        <View style={styles.listContainer}>
          {student.subjects.map((s) => (
            <TouchableOpacity key={s.code} style={styles.selectCard} onPress={() => setSubject(s.code)}>
              <Text style={styles.selectCardText}>{s.name}</Text>
              <ChevronRight size={20} color={COLORS.muted} />
            </TouchableOpacity>
          ))}
        </View>
      </Screen>
    );

  if (!module)
    return (
      <Screen>
        {renderHeader("Select Module", `Subject: ${subject}`)}
        <View style={styles.listContainer}>
          {SUBJECT_SYLLABUS[subject].modules.map((m) => (
            <TouchableOpacity key={m.module} style={styles.selectCard} onPress={() => setModule(m.module)}>
              <Text style={styles.selectCardText}>{m.module}</Text>
              <ChevronRight size={20} color={COLORS.muted} />
            </TouchableOpacity>
          ))}
        </View>
      </Screen>
    );

  if (!topic)
    return (
      <Screen>
        {renderHeader("Select Topic", `Module: ${module}`)}
        <View style={styles.listContainer}>
          {SUBJECT_SYLLABUS[subject].modules
            .find((m) => m.module === module)!
            .topics.map((t) => (
              <TouchableOpacity key={t} style={styles.selectCard} onPress={() => setTopic(t)}>
                <Text style={styles.selectCardText}>{t}</Text>
                <ChevronRight size={20} color={COLORS.muted} />
              </TouchableOpacity>
            ))}
        </View>
      </Screen>
    );

  if (questions.length === 0)
    return (
      <Screen>
        <View style={styles.centerContainer}>
          <View style={styles.emptyIconBox}>
            <Star size={48} color={COLORS.muted} />
          </View>
          <Text style={styles.title}>No Quiz Available</Text>
          <Text style={styles.subtitleCenter}>Add notes for this topic to generate a quiz.</Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() =>
              navigation.navigate("Notes", {
                studentId: route.params.studentId,
                subject: subject,
                module: module,
                topic: topic,
              })
            }
          >
            <Text style={styles.primaryBtnText}>Add Notes ✍️</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );

  if (reviewMode)
    return (
      <Screen>
        {renderHeader("Review Answers", "See how you did")}
        <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
          {questions.map((q, i) => {
            const a = answers[i];
            const isCorrect = a.selected === a.correct;
            return (
              <View key={i} style={[styles.reviewCard, isCorrect ? styles.reviewCardCorrect : styles.reviewCardWrong]}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewQ}>Q{i + 1}. {q.question}</Text>
                  {isCorrect ? (
                    <CheckCircle2 size={24} color={COLORS.success} />
                  ) : (
                    <XCircle size={24} color={COLORS.danger} />
                  )}
                </View>

                <Text style={[styles.reviewText, isCorrect ? styles.correctText : styles.wrongText]}>
                  Your Answer: {q.options[a.selected]}
                </Text>

                {!isCorrect && (
                  <Text style={[styles.reviewText, styles.correctText]}>
                    Correct Answer: {q.options[a.correct]}
                  </Text>
                )}

                <View style={[styles.explanationBox, { marginTop: 12 }]}>
                  <Text style={styles.explanationTitle}>Explanation</Text>
                  <Text style={styles.explanationText}>{q.explanation}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </Screen>
    );

  if (finished)
    return (
      <Screen>
        <View style={styles.centerContainer}>
          <View style={styles.trophyContainer}>
            <Trophy size={64} color="#F59E0B" />
          </View>
          <Text style={styles.finishTitle}>Quiz Completed!</Text>
          <Text style={styles.finishSubtitle}>Great job testing your knowledge.</Text>
          
          <View style={styles.scoreBoard}>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{score}</Text>
              <Text style={styles.scoreLabel}>Correct</Text>
            </View>
            <View style={styles.scoreDivider} />
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{questions.length}</Text>
              <Text style={styles.scoreLabel}>Total</Text>
            </View>
          </View>

          <TouchableOpacity style={[styles.primaryBtn, { width: "100%" }]} onPress={() => setReviewMode(true)}>
            <BookOpen size={20} color="#fff" style={styles.btnIcon} />
            <Text style={styles.primaryBtnText}>Review All Answers</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.secondaryBtn} 
            onPress={() => {
              setTopic(null); // Back to topic selection
            }}
          >
            <Text style={styles.secondaryBtnText}>Try Another Topic</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );

  return (
    <Screen scroll={false}>
      <View style={styles.quizHeader}>
        <View style={{ flex: 1 }}>
          <View style={styles.progressHeader}>
           <Text style={styles.progressText}>Question {index + 1} of {questions.length}</Text>
           {streak >= 2 && (
             <View style={styles.streakBadge}>
               <Flame size={16} color="#EF4444" />
               <Text style={styles.streakText}>{streak} Streak!</Text>
             </View>
           )}
          </View>
          <View style={styles.progressBarBg}>
            <Animated.View
              style={[
                styles.progressBarFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0%", "100%"],
                  }),
                },
              ]}
            />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.quizBody} showsVerticalScrollIndicator={false}>
        <Text style={styles.question}>{current!.question}</Text>

        <View style={styles.optionsContainer}>
          {current!.options.map((opt, i) => {
            const isSelected = selected === i;
            const isCorrect = showAnswer && i === current!.answer;
            const isWrong = showAnswer && isSelected && !isCorrect;

            return (
              <TouchableOpacity
                key={i}
                disabled={showAnswer}
                style={[
                  styles.optionCard,
                  isSelected && !showAnswer && styles.selectedOption,
                  isCorrect && styles.correctOption,
                  isWrong && styles.wrongOption,
                ]}
                onPress={() => answer(i)}
                activeOpacity={0.7}
              >
                <View style={styles.optionContent}>
                  <View style={[
                    styles.optionRadio,
                    isSelected && !showAnswer && styles.selectedRadio,
                    isCorrect && styles.correctRadio,
                    isWrong && styles.wrongRadio,
                  ]}>
                    {isCorrect && <CheckCircle2 size={16} color="#fff" />}
                    {isWrong && <XCircle size={16} color="#fff" />}
                  </View>
                  <Text style={[
                    styles.optionText,
                    isCorrect && styles.correctOptionText,
                    isWrong && styles.wrongOptionText,
                  ]}>{opt}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {showAnswer && (
          <View style={styles.feedbackContainer}>
            <View style={[styles.feedbackBadge, selected === current!.answer ? styles.feedbackCorrect : styles.feedbackWrong]}>
              {selected === current!.answer ? (
                <>
                  <CheckCircle2 size={20} color={COLORS.success} />
                  <Text style={styles.feedbackTextCorrect}>Excellent!</Text>
                </>
              ) : (
                <>
                  <XCircle size={20} color={COLORS.danger} />
                  <Text style={styles.feedbackTextWrong}>Not quite</Text>
                </>
              )}
            </View>

            <View style={styles.explanationBox}>
              <Text style={styles.explanationTitle}>Explanation</Text>
              <Text style={styles.explanationText}>{current!.explanation}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {showAnswer && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.primaryBtn} onPress={nextQuestion}>
            <Text style={styles.primaryBtnText}>
              {index + 1 >= questions.length ? "See Results" : "Next Question"}
            </Text>
            <ArrowRight size={20} color="#fff" style={styles.btnIconRight} />
          </TouchableOpacity>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  headerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  headerTitle: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 15, color: COLORS.textSecondary, marginTop: 4 },

  title: { fontSize: 22, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 8 },
  subtitleCenter: { fontSize: 15, color: COLORS.textSecondary, textAlign: "center", marginBottom: 24 },

  listContainer: { paddingBottom: 24 },
  selectCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.card,
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  selectCardText: { fontSize: 16, fontWeight: "500", color: COLORS.textPrimary },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  emptyIconBox: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  quizHeader: {
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  progressText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#EF4444",
    marginLeft: 4,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: "#E2E8F0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },

  quizBody: {
    paddingBottom: 40,
  },
  question: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 32,
    lineHeight: 30,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  
  selectedOption: { borderColor: COLORS.primary, backgroundColor: "#EEF2FF" },
  selectedRadio: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  
  correctOption: { borderColor: COLORS.success, backgroundColor: "#F0FDF4" },
  correctRadio: { borderColor: COLORS.success, backgroundColor: COLORS.success },
  correctOptionText: { color: "#166534", fontWeight: "600" },

  wrongOption: { borderColor: COLORS.danger, backgroundColor: "#FEF2F2" },
  wrongRadio: { borderColor: COLORS.danger, backgroundColor: COLORS.danger },
  wrongOptionText: { color: "#991B1B", fontWeight: "600" },

  feedbackContainer: {
    marginTop: 24,
  },
  feedbackBadge: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  feedbackCorrect: { backgroundColor: "#DCFCE7" },
  feedbackWrong: { backgroundColor: "#FEE2E2" },
  feedbackTextCorrect: { fontSize: 16, fontWeight: "700", color: COLORS.success, marginLeft: 8 },
  feedbackTextWrong: { fontSize: 16, fontWeight: "700", color: COLORS.danger, marginLeft: 8 },

  explanationBox: {
    backgroundColor: "#F8FAFC",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  explanationTitle: { fontWeight: "700", color: COLORS.textPrimary, marginBottom: 6 },
  explanationText: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },

  footer: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  btnIcon: { marginRight: 8 },
  btnIconRight: { marginLeft: 8 },

  secondaryBtn: {
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 16,
    width: "100%",
    alignItems: "center",
  },
  secondaryBtnText: { color: COLORS.textSecondary, fontSize: 16, fontWeight: "600" },

  trophyContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  finishTitle: { fontSize: 28, fontWeight: "800", color: COLORS.textPrimary, marginBottom: 8 },
  finishSubtitle: { fontSize: 16, color: COLORS.textSecondary, marginBottom: 32 },
  scoreBoard: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    width: "100%",
    marginBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  scoreItem: { flex: 1, alignItems: "center" },
  scoreValue: { fontSize: 36, fontWeight: "800", color: COLORS.primary, marginBottom: 4 },
  scoreLabel: { fontSize: 14, fontWeight: "600", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 1 },
  scoreDivider: { width: 1, backgroundColor: "#E2E8F0", marginHorizontal: 16 },

  reviewCard: {
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  reviewCardCorrect: { borderColor: "#DCFCE7", backgroundColor: "#F0FDF4" },
  reviewCardWrong: { borderColor: "#FEE2E2", backgroundColor: "#FEF2F2" },
  reviewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  reviewQ: { flex: 1, fontSize: 16, fontWeight: "700", color: COLORS.textPrimary, marginRight: 12, lineHeight: 24 },
  reviewText: { fontSize: 15, marginBottom: 4, fontWeight: "500" },
  correctText: { color: "#166534" },
  wrongText: { color: "#991B1B" },
});
