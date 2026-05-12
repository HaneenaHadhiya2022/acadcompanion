import { useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { RefreshCw, CheckCircle2, ChevronLeft } from "lucide-react-native";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Sudoku">;

type Difficulty = "Easy" | "Normal" | "Hard" | null;

const BOARDS = {
  Easy: {
    initial: [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
  },
  Normal: {
    initial: [
      [0, 0, 0, 2, 6, 0, 7, 0, 1],
      [6, 8, 0, 0, 7, 0, 0, 9, 0],
      [1, 9, 0, 0, 0, 4, 5, 0, 0],
      [8, 2, 0, 1, 0, 0, 0, 4, 0],
      [0, 0, 4, 6, 0, 2, 9, 0, 0],
      [0, 5, 0, 0, 0, 3, 0, 2, 8],
      [0, 0, 9, 3, 0, 0, 0, 7, 4],
      [0, 4, 0, 0, 5, 0, 0, 3, 6],
      [7, 0, 3, 0, 1, 8, 0, 0, 0],
    ],
    solution: [
      [4, 3, 5, 2, 6, 9, 7, 8, 1],
      [6, 8, 2, 5, 7, 1, 4, 9, 3],
      [1, 9, 7, 8, 3, 4, 5, 6, 2],
      [8, 2, 6, 1, 9, 5, 3, 4, 7],
      [3, 7, 4, 6, 8, 2, 9, 1, 5],
      [9, 5, 1, 7, 4, 3, 6, 2, 8],
      [5, 1, 9, 3, 2, 6, 8, 7, 4],
      [2, 4, 8, 9, 5, 7, 1, 3, 6],
      [7, 6, 3, 4, 1, 8, 2, 5, 9],
    ],
  },
  Hard: {
    initial: [
      [0, 0, 0, 6, 0, 0, 4, 0, 0],
      [7, 0, 0, 0, 0, 3, 6, 0, 0],
      [0, 0, 0, 0, 9, 1, 0, 8, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 5, 0, 1, 8, 0, 0, 0, 3],
      [0, 0, 0, 3, 0, 6, 0, 4, 5],
      [0, 4, 0, 2, 0, 0, 0, 6, 0],
      [9, 0, 3, 0, 0, 0, 0, 0, 0],
      [0, 2, 0, 0, 0, 0, 1, 0, 0],
    ],
    solution: [
      [5, 8, 1, 6, 7, 2, 4, 3, 9],
      [7, 9, 2, 8, 4, 3, 6, 5, 1],
      [3, 6, 4, 5, 9, 1, 7, 8, 2],
      [4, 3, 8, 9, 5, 7, 2, 1, 6],
      [2, 5, 6, 1, 8, 4, 9, 7, 3],
      [1, 7, 9, 3, 2, 6, 8, 4, 5],
      [8, 4, 5, 2, 1, 9, 3, 6, 7],
      [9, 1, 3, 7, 6, 8, 5, 2, 4],
      [6, 2, 7, 4, 3, 5, 1, 9, 8],
    ],
  },
};

export default function SudokuScreen({ navigation, route }: Props) {
  const { studentId } = route.params;
  const [difficulty, setDifficulty] = useState<Difficulty>(null);
  
  const [board, setBoard] = useState<number[][]>([]);
  const [initialBoard, setInitialBoard] = useState<number[][]>([]);
  const [solutionBoard, setSolutionBoard] = useState<number[][]>([]);

  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  // Initialize board when difficulty is chosen
  const selectDifficulty = useCallback((level: NonNullable<Difficulty>) => {
    setDifficulty(level);
    const { initial, solution } = BOARDS[level];
    setInitialBoard(initial);
    setSolutionBoard(solution);
    setBoard(initial.map((row) => [...row]));
    setSelectedCell(null);
    setIsComplete(false);
  }, []);

  const handleCellPress = (r: number, c: number) => {
    if (initialBoard[r][c] === 0) {
      setSelectedCell({ r, c });
    } else {
      setSelectedCell(null);
    }
  };

  const handleNumberPress = (num: number) => {
    if (selectedCell) {
      const { r, c } = selectedCell;
      const newBoard = board.map((row) => [...row]);
      newBoard[r][c] = num;
      setBoard(newBoard);
      checkWin(newBoard);
    }
  };

  const handleClearCell = () => {
    if (selectedCell) {
      const { r, c } = selectedCell;
      const newBoard = board.map((row) => [...row]);
      newBoard[r][c] = 0;
      setBoard(newBoard);
    }
  };

  const checkWin = (currentBoard: number[][]) => {
    let win = true;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (currentBoard[r][c] !== solutionBoard[r][c]) {
          win = false;
        }
      }
    }
    setIsComplete(win);
  };

  const resetGame = () => {
    setBoard(initialBoard.map((row) => [...row]));
    setSelectedCell(null);
    setIsComplete(false);
  };

  const handlePlayAgain = async () => {
    const { consumePlay } = require("../../services/gameService");
    const { Alert } = require("react-native");
    const success = await consumePlay(studentId, "Sudoku");
    if (!success) {
      Alert.alert("Limit Reached", "You have used all your plays for today!");
      navigation.goBack();
      return;
    }
    resetGame();
  };

  const changeDifficulty = () => {
    setDifficulty(null);
  };

  // 1) Menu screen if no difficulty selected
  if (!difficulty) {
    return (
      <Screen>
        <View style={styles.menuHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.menuHeaderTitles}>
            <Text style={styles.title}>Sudoku</Text>
            <Text style={styles.subtitle}>Choose your puzzle difficulty</Text>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={[styles.difficultyCard, { borderLeftColor: COLORS.success }]}
            onPress={() => selectDifficulty("Easy")}
          >
            <Text style={styles.difficultyTitle}>Easy</Text>
            <Text style={styles.difficultySubtitle}>Perfect for beginners. Lots of given numbers.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.difficultyCard, { borderLeftColor: COLORS.warning }]}
            onPress={() => selectDifficulty("Normal")}
          >
            <Text style={styles.difficultyTitle}>Normal</Text>
            <Text style={styles.difficultySubtitle}>A standard puzzle requiring basic logic.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.difficultyCard, { borderLeftColor: COLORS.danger }]}
            onPress={() => selectDifficulty("Hard")}
          >
            <Text style={styles.difficultyTitle}>Hard</Text>
            <Text style={styles.difficultySubtitle}>Fewer given numbers. For Sudoku veterans.</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  // 2) Game Screen
  return (
    <Screen scroll={false}>
      <View style={styles.gameHeader}>
        <TouchableOpacity style={styles.backButton} onPress={changeDifficulty}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitles}>
          <Text style={styles.titleSmall}>Sudoku</Text>
          <View style={styles.difficultyBadge}>
             <Text style={styles.difficultyBadgeText}>{difficulty}</Text>
          </View>
        </View>
      </View>

      {isComplete ? (
        <View style={styles.successContainer}>
          <CheckCircle2 size={64} color={COLORS.success} />
          <Text style={styles.successText}>Puzzle Solved!</Text>
          
          <TouchableOpacity style={styles.resetButton} onPress={handlePlayAgain}>
            <RefreshCw size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.resetBtnText}>Play Again</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.resetButton, styles.menuButton]} onPress={() => navigation.goBack()}>
            <Text style={[styles.resetBtnText, styles.menuBtnText]}>Back to Games</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.boardContainer}>
            <View style={styles.board}>
              {board.map((row, r) => (
                <View key={`row-${r}`} style={styles.row}>
                  {row.map((cell, c) => {
                    const isInitial = initialBoard[r][c] !== 0;
                    const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                    
                    const borderBottomWidth = (r === 2 || r === 5) ? 2 : 1;
                    const borderRightWidth = (c === 2 || c === 5) ? 2 : 1;

                    return (
                      <TouchableOpacity
                        key={`cell-${r}-${c}`}
                        style={[
                          styles.cell,
                          { borderBottomWidth, borderRightWidth },
                          isSelected && styles.selectedCell,
                          isInitial && styles.initialCell,
                        ]}
                        onPress={() => handleCellPress(r, c)}
                        activeOpacity={isInitial ? 1 : 0.7}
                      >
                        <Text
                          style={[
                            styles.cellText,
                            isInitial ? styles.initialText : styles.userText,
                          ]}
                        >
                          {cell !== 0 ? cell : ""}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.numpadContainer}>
            <View style={styles.numRow}>
              {[1, 2, 3, 4, 5].map((num) => (
                <TouchableOpacity
                  key={`num-${num}`}
                  style={styles.numButton}
                  onPress={() => handleNumberPress(num)}
                  disabled={!selectedCell}
                >
                  <Text style={styles.numText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.numRow}>
              {[6, 7, 8, 9].map((num) => (
                <TouchableOpacity
                  key={`num-${num}`}
                  style={styles.numButton}
                  onPress={() => handleNumberPress(num)}
                  disabled={!selectedCell}
                >
                  <Text style={styles.numText}>{num}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.numButton, styles.clearButton]}
                onPress={handleClearCell}
                disabled={!selectedCell}
              >
                <Text style={styles.clearText}>X</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 32,
    marginTop: 16,
  },
  menuHeaderTitles: {
    flex: 1,
  },
  title: { fontSize: 28, fontWeight: "800", color: COLORS.textPrimary, marginBottom: 4 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary },
  
  menuContainer: {
    paddingHorizontal: 8,
  },
  difficultyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  difficultyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  difficultySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  gameHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 8,
  },
  backButton: {
    padding: 8,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    marginRight: 16,
  },
  headerTitles: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  titleSmall: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginRight: 12,
  },
  difficultyBadge: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textTransform: "uppercase",
  },

  boardContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  board: {
    borderWidth: 2,
    borderColor: "#1E293B",
    backgroundColor: COLORS.card,
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    width: 38,
    height: 38,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderTopWidth: 0,
    borderLeftWidth: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  initialCell: {
    backgroundColor: "#F1F5F9",
  },
  selectedCell: {
    backgroundColor: "#DBEAFE",
  },
  cellText: {
    fontSize: 18,
    fontWeight: "600",
  },
  initialText: {
    color: "#0F172A",
  },
  userText: {
    color: COLORS.primary,
  },

  numpadContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  numRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  numButton: {
    backgroundColor: COLORS.card,
    width: 58,
    height: 58,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  numText: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  clearButton: {
    backgroundColor: "#FEE2E2",
  },
  clearText: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.danger,
  },
  
  successContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  successText: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.success,
    marginTop: 16,
    marginBottom: 32,
  },
  resetButton: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    justifyContent: "center",
    marginBottom: 12,
  },
  resetBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  menuButton: {
    backgroundColor: "#E2E8F0",
  },
  menuBtnText: {
    color: COLORS.textPrimary,
  },
});
