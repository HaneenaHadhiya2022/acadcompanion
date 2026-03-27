import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { RefreshCw, CheckCircle2, ChevronLeft, Flag } from "lucide-react-native";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Zip">;

const GRID_SIZE = 5;
const START = { r: 0, c: 0 };
const END = { r: 4, c: 4 };
const OBSTACLES = [
  { r: 1, c: 1 },
  { r: 1, c: 2 },
  { r: 3, c: 0 },
  { r: 2, c: 4 },
];

export default function ZipScreen({ navigation }: Props) {
  const [path, setPath] = useState<{ r: number; c: number }[]>([START]);
  const [isWon, setIsWon] = useState(false);

  const head = path[path.length - 1];

  const handlePress = (r: number, c: number) => {
    if (isWon) return;

    // Check if it's an obstacle
    if (OBSTACLES.some((obs) => obs.r === r && obs.c === c)) return;

    // Check if tapping the previous cell (Undo)
    if (path.length > 1) {
      const prev = path[path.length - 2];
      if (prev.r === r && prev.c === c) {
        setPath(path.slice(0, -1));
        return;
      }
    }

    // Check if it's already in the path (Can't cross own path)
    if (path.some((p) => p.r === r && p.c === c)) return;

    // Check if it's adjacent to the current head
    const isAdjacent = Math.abs(head.r - r) + Math.abs(head.c - c) === 1;

    if (isAdjacent) {
      const newPath = [...path, { r, c }];
      setPath(newPath);

      // Check win condition: Reached END and visited all non-obstacle cells
      const targetLength = GRID_SIZE * GRID_SIZE - OBSTACLES.length;
      if (r === END.r && c === END.c) {
        if (newPath.length === targetLength) {
          setIsWon(true);
        } else {
          // Reached end but didn't fill the board yet - optional: reset or show warning
          // Let's just let them undo
        }
      }
    }
  };

  const resetGame = () => {
    setPath([START]);
    setIsWon(false);
  };

  const renderGrid = () => {
    const grid = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const isStart = r === START.r && c === START.c;
        const isEnd = r === END.r && c === END.c;
        const isObstacle = OBSTACLES.some((obs) => obs.r === r && obs.c === c);
        const pathIndex = path.findIndex((p) => p.r === r && p.c === c);
        const isHead = pathIndex === path.length - 1;

        let cellContent = null;
        if (isStart) cellContent = <View style={styles.startDot} />;
        if (isEnd) cellContent = <Flag size={20} color="#EA580C" />;
        
        const cellStyles: any[] = [styles.cell];
        if (isObstacle) cellStyles.push(styles.obstacleCell);
        else if (pathIndex !== -1) cellStyles.push(styles.pathCell);
        
        if (isHead) cellStyles.push(styles.headCell);

        row.push(
          <TouchableOpacity
            key={`cell-${r}-${c}`}
            style={cellStyles}
            activeOpacity={0.7}
            onPress={() => handlePress(r, c)}
          >
            {cellContent}
            {/* Draw connecting lines if in path */}
            {pathIndex > 0 && (
               <View style={getConnectionStyle(path[pathIndex - 1], path[pathIndex]) as any} />
            )}
            {pathIndex !== -1 && pathIndex < path.length - 1 && (
               <View style={getConnectionStyle(path[pathIndex], path[pathIndex + 1]) as any} />
            )}
          </TouchableOpacity>
        );
      }
      grid.push(<View key={`row-${r}`} style={styles.row}>{row}</View>);
    }
    return grid;
  };

  // Helper to draw lines between centers of adjacent path cells (simplified)
  const getConnectionStyle = (from: {r: number, c: number}, to: {r: number, c: number}) => {
    const isVertical = from.c === to.c;
    const isDown = to.r > from.r;
    const isRight = to.c > from.c;

    if (isVertical) {
      return {
        position: 'absolute',
        width: 8,
        height: '100%',
        backgroundColor: '#F97316',
        top: isDown ? '50%' : '-50%',
        left: '50%',
        marginLeft: -4,
        zIndex: -1,
      } as const;
    } else {
      return {
        position: 'absolute',
        height: 8,
        width: '100%',
        backgroundColor: '#F97316',
        top: '50%',
        marginTop: -4,
        left: isRight ? '50%' : '-50%',
        zIndex: -1,
      } as const;
    }
  };

  return (
    <Screen scroll={false}>
      <View style={styles.gameHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.titleSmall}>Zip</Text>
      </View>

      <View style={styles.header}>
        <Text style={styles.subtitle}>Trace a continuous path from start to finish, visiting every white square exactly once.</Text>
      </View>

      {isWon ? (
        <View style={styles.successContainer}>
          <CheckCircle2 size={64} color={COLORS.success} />
          <Text style={styles.successText}>Puzzle Solved!</Text>
          <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
            <RefreshCw size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.resetBtnText}>Play Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.boardContainer}>
          <View style={styles.boardWrapper}>
            {renderGrid()}
          </View>
          
          <TouchableOpacity style={[styles.resetButton, styles.restartBtn]} onPress={resetGame}>
            <Text style={[styles.resetBtnText, styles.restartBtnText]}>Reset Path</Text>
          </TouchableOpacity>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gameHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 8,
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 8,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    marginRight: 16,
  },
  titleSmall: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  subtitle: {
    fontSize: 16,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
  },
  boardContainer: {
    alignItems: "center",
  },
  boardWrapper: {
    backgroundColor: "#E2E8F0",
    padding: 8,
    borderRadius: 16,
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    width: 60,
    height: 60,
    backgroundColor: "#FFFFFF",
    margin: 2,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    position: 'relative',
    overflow: 'hidden',
  },
  obstacleCell: {
    backgroundColor: "#94A3B8",
  },
  pathCell: {
    backgroundColor: "#FFEDD5",
  },
  headCell: {
    backgroundColor: "#FDBA74",
    borderWidth: 2,
    borderColor: "#F97316",
  },
  startDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#F97316",
    zIndex: 10,
  },
  successContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  successText: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.success,
    marginTop: 16,
    marginBottom: 32,
  },
  resetButton: {
    backgroundColor: "#F97316",
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  resetBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  restartBtn: {
    backgroundColor: "#F1F5F9",
    marginTop: 40,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  restartBtnText: {
    color: "#475569"
  }
});
