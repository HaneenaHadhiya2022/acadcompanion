import { useState, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { RefreshCw } from "lucide-react-native";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

type Props = NativeStackScreenProps<RootStackParamList, "TicTacToe">;

type Player = "X" | "O" | null;

export default function TicTacToeScreen({ navigation, route }: Props) {
  const { studentId } = route.params;
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [winner, setWinner] = useState<Player | "Draw">(null);

  const checkWinner = (squares: Player[]) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    if (squares.every((square) => square !== null)) {
      return "Draw";
    }
    return null;
  };

  const handlePress = useCallback(
    (index: number) => {
      if (board[index] || winner) return; // Ignore if already filled or game over

      const newBoard = [...board];
      newBoard[index] = "X";
      setBoard(newBoard);

      const newWinner = checkWinner(newBoard);
      setWinner(newWinner);
      setIsXNext(false);

      if (!newWinner) {
        // AI Turn (Random Empty Slot)
        setTimeout(() => {
          const emptyIndices = newBoard
            .map((val, i) => (val === null ? i : null))
            .filter((val) => val !== null) as number[];

          if (emptyIndices.length > 0) {
            const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
            newBoard[randomIndex] = "O";
            setBoard([...newBoard]);
            setWinner(checkWinner(newBoard));
            setIsXNext(true);
          }
        }, 500); // Small delay to simulate "thinking"
      }
    },
    [board, winner]
  );

  const resetGame = async () => {
    const { consumePlay } = require("../../services/gameService");
    const success = await consumePlay(studentId, "TicTacToe");
    if (!success) {
      Alert.alert("Limit Reached", "You have used all your plays for today!");
      navigation.goBack();
      return;
    }
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
  };

  const renderSquare = (index: number) => (
    <TouchableOpacity
      style={styles.square}
      onPress={() => handlePress(index)}
      disabled={board[index] !== null || winner !== null || !isXNext}
    >
      <Text style={[styles.squareText, board[index] === "X" ? styles.xText : styles.oText]}>
        {board[index]}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Tic-Tac-Toe</Text>
        <Text style={styles.subtitle}>You are playing as 'X' against the AI.</Text>
      </View>

      <View style={styles.statusContainer}>
        {winner ? (
          <Text style={styles.winnerText}>
            {winner === "Draw" ? "It's a Draw!" : `${winner} Wins!`}
          </Text>
        ) : (
          <Text style={styles.statusText}>
            {isXNext ? "Your Turn (X)" : "AI is thinking (O)..."}
          </Text>
        )}
      </View>

      <View style={styles.boardContainer}>
        <View style={styles.board}>
          <View style={styles.row}>
            {renderSquare(0)}
            {renderSquare(1)}
            {renderSquare(2)}
          </View>
          <View style={styles.row}>
            {renderSquare(3)}
            {renderSquare(4)}
            {renderSquare(5)}
          </View>
          <View style={styles.row}>
            {renderSquare(6)}
            {renderSquare(7)}
            {renderSquare(8)}
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
        <RefreshCw size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.resetButtonText}>Restart Game</Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: 24,
    marginTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  statusContainer: {
    alignItems: "center",
    marginBottom: 32,
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusText: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  winnerText: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.primary,
  },
  boardContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  board: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  row: {
    flexDirection: "row",
  },
  square: {
    width: 90,
    height: 90,
    backgroundColor: "#F8FAFC",
    margin: 4,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  squareText: {
    fontSize: 48,
    fontWeight: "bold",
  },
  xText: {
    color: COLORS.primary,
  },
  oText: {
    color: COLORS.warning,
  },
  resetButton: {
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 16,
    marginHorizontal: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  resetButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
