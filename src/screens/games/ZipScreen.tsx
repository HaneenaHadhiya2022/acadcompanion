import { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import { RefreshCw, CheckCircle2, ChevronLeft, Undo2 } from "lucide-react-native";
import Screen from "../../ui/Screen";
import { COLORS } from "../../ui/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Zip">;

const GRID_SIZE = 5;

// The sequential nodes
const NODES = [
  { id: 1, r: 0, c: 0 },
  { id: 2, r: 4, c: 0 },
  { id: 3, r: 4, c: 4 },
  { id: 4, r: 0, c: 4 },
  { id: 5, r: 2, c: 1 },
  { id: 6, r: 2, c: 2 },
];

export default function ZipScreen({ navigation, route }: Props) {
  const { studentId } = route.params;
  const [path, setPath] = useState<{ r: number; c: number }[]>([{ r: 0, c: 0 }]);
  const [targetId, setTargetId] = useState<number>(2);
  const [isWon, setIsWon] = useState(false);

  const head = path[path.length - 1];

  const handlePress = (r: number, c: number) => {
    if (isWon) return;

    // Check if tapping the previous cell (Undo)
    if (path.length > 1) {
      const prev = path[path.length - 2];
      if (prev.r === r && prev.c === c) {
        handleUndo();
        return;
      }
    }

    // Can't cross own path
    if (path.some((p) => p.r === r && p.c === c)) return;

    // Check if it's adjacent to the current head
    const isAdjacent = Math.abs(head.r - r) + Math.abs(head.c - c) === 1;

    if (isAdjacent) {
      const node = NODES.find(n => n.r === r && n.c === c);
      
      if (node) {
        // If stepping on a node, it must be the targetId
        if (node.id === targetId) {
          setPath([...path, { r, c }]);
          if (targetId === NODES.length) {
            setIsWon(true);
          } else {
            setTargetId(targetId + 1);
          }
        }
        // If it's the wrong node, ignore tap (can't step on it yet)
      } else {
        // Empty cell, add to path
        setPath([...path, { r, c }]);
      }
    }
  };

  const handleUndo = () => {
    if (path.length > 1) {
      const removed = path[path.length - 1];
      setPath(path.slice(0, -1));
      
      const removedNode = NODES.find(n => n.r === removed.r && n.c === removed.c);
      if (removedNode) {
        setTargetId(removedNode.id);
      }
    }
  };

  const resetGame = () => {
    setPath([{ r: 0, c: 0 }]);
    setTargetId(2);
    setIsWon(false);
  };

  const handlePlayAgain = async () => {
    const { consumePlay } = require("../../services/gameService");
    const { Alert } = require("react-native");
    const success = await consumePlay(studentId, "Zip");
    if (!success) {
      Alert.alert("Limit Reached", "You have used all your plays for today!");
      navigation.goBack();
      return;
    }
    resetGame();
  };

  const renderGrid = () => {
    const grid = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const pathIndex = path.findIndex((p) => p.r === r && p.c === c);
        const isPath = pathIndex !== -1;
        const node = NODES.find(n => n.r === r && n.c === c);

        row.push(
          <TouchableOpacity
            key={`cell-${r}-${c}`}
            style={[styles.cell, isPath && styles.pathCell]}
            activeOpacity={0.7}
            onPress={() => handlePress(r, c)}
          >
            {node && (
              <View style={styles.nodeCircle}>
                <Text style={styles.nodeText}>{node.id}</Text>
              </View>
            )}
            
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

  const getConnectionStyle = (from: {r: number, c: number}, to: {r: number, c: number}) => {
    const isVertical = from.c === to.c;
    const isDown = to.r > from.r;
    const isRight = to.c > from.c;

    const thickness = 22; // Very thick path like in screenshot
    const offset = -(thickness / 2);

    return {
      position: 'absolute',
      backgroundColor: '#EF4444', // thick red
      zIndex: -1, // Behind the node circle
      ...(isVertical ? {
        width: thickness,
        height: '100%',
        left: '50%',
        marginLeft: offset,
        top: isDown ? '50%' : '-50%',
      } : {
        height: thickness,
        width: '100%',
        top: '50%',
        marginTop: offset,
        left: isRight ? '50%' : '-50%',
      })
    } as const;
  };

  return (
    <Screen scroll={false} style={styles.container as any}>
      <View style={styles.gameHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.titleSmall}>Sequence</Text>
      </View>

      <View style={styles.header}>
        <Text style={styles.subtitle}>Connect the numbers in order without crossing your path.</Text>
      </View>

      {isWon ? (
        <View style={styles.successContainer}>
          <CheckCircle2 size={64} color={COLORS.success} />
          <Text style={styles.successText}>Sequence Completed!</Text>
          <TouchableOpacity style={styles.playAgainBtn} onPress={handlePlayAgain}>
            <RefreshCw size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.playAgainBtnText}>Play Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.boardContainer}>
          <View style={styles.boardWrapper}>
            {renderGrid()}
          </View>
          
          <View style={styles.controlsRow}>
            <TouchableOpacity style={styles.controlBtn} onPress={handleUndo}>
              <Undo2 size={20} color="#475569" style={{ marginRight: 8 }} />
              <Text style={styles.controlBtnText}>Undo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.controlBtn} onPress={resetGame}>
              <RefreshCw size={20} color="#475569" style={{ marginRight: 8 }} />
              <Text style={styles.controlBtnText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F3F4F6', // Light grey background like in screenshot
  },
  gameHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 8,
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 8,
    backgroundColor: "#E2E8F0",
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
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  row: {
    flexDirection: "row",
  },
  cell: {
    width: 60,
    height: 60,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    position: 'relative',
    zIndex: 1, // base level
  },
  pathCell: {
    backgroundColor: "#FECACA", // Light red background for visited cells
  },
  nodeCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10, // Top of line
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  nodeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  controlsRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 40,
  },
  controlBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  controlBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#475569",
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
  playAgainBtn: {
    backgroundColor: "#EF4444",
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  playAgainBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
