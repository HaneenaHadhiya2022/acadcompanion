import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, Dimensions } from "react-native";
import { ChevronLeft, Play, Lock, User, Heart } from "lucide-react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { RootStackParamList } from "../navigation/AppNavigator";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { getGameState, consumePlay, formatTimeLeft, GameState, GameKey } from "../services/gameService";

type Props = NativeStackScreenProps<RootStackParamList, "BrainTeasers">;

const { width } = Dimensions.get("window");

export default function BrainTeasersScreen({ navigation, route }: Props) {
  const { studentId } = route.params;
  const [sudokuState, setSudokuState] = useState<GameState | null>(null);
  const [zipState, setZipState] = useState<GameState | null>(null);
  const [tictactoeState, setTictactoeState] = useState<GameState | null>(null);

  useFocusEffect(
    useCallback(() => {
      const loadLimits = async () => {
        setSudokuState(await getGameState(studentId, "Sudoku"));
        setZipState(await getGameState(studentId, "Zip"));
        setTictactoeState(await getGameState(studentId, "TicTacToe"));
      };
      loadLimits();
    }, [])
  );

  const handlePlay = async (game: GameKey) => {
    const success = await consumePlay(studentId, game);
    if (success) {
      navigation.navigate(game as any, { studentId });
    }
  };

  const renderCard = (
    game: GameKey,
    title: string,
    state: GameState | null,
    colors: [string, string],
    emoji: string,
    marginTop: number = 0
  ) => {
    const isLocked = state?.playsLeft === 0;
    const Icon = isLocked ? Lock : Play;

    return (
      <View style={[styles.cardWrapper, { marginTop }]}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handlePlay(game)}
          disabled={isLocked}
          style={styles.touchableCard}
        >
          <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardBackground}
          >
            <View style={styles.cardContent}>
              <View style={styles.iconCircle}>
                <Icon size={16} color="#FFF" />
              </View>
              <View style={styles.textContainer}>
                {state && (
                  <Text style={styles.cardSubtitle}>
                    {state.playsLeft > 0 
                      ? `${state.playsLeft}/3 plays left` 
                      : `Restores in ${formatTimeLeft(state.lastReset)}`}
                  </Text>
                )}
                <Text style={styles.cardTitle}>{title}</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
        
        {/* Floating 3D-like Illustration (Emoji) */}
        <View style={styles.illustrationContainer} pointerEvents="none">
          <Text style={styles.illustrationText}>{emoji}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.mainTitle}>Let's Play</Text>
          <Text style={styles.mainSubtitle}>Be the first!</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={20} color="#4274F6" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton}>
            <Heart size={20} color="#4274F6" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton}>
            <User size={20} color="#4274F6" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {renderCard(
          "Sudoku", 
          "Sudoku", 
          sudokuState, 
          ['#ED6A7B', '#F89B7E'], 
          "🧠",
          20 // top margin to allow space for floating emoji
        )}
        
        {renderCard(
          "Zip", 
          "Zip Pathfinder", 
          zipState, 
          ['#4274F6', '#26D0CE'], 
          "🎈",
          40
        )}
        
        {renderCard(
          "TicTacToe", 
          "Tic-Tac-Toe", 
          tictactoeState, 
          ['#9B73D5', '#E48FD0'], 
          "🎯",
          40
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 10,
  },
  mainTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ED6A7B',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  mainSubtitle: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  scrollContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 30, // give room for first illustration
  },
  cardWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  touchableCard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardBackground: {
    borderRadius: 24,
    minHeight: 160,
    overflow: 'hidden',
  },
  cardContent: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  textContainer: {
    marginTop: 30,
  },
  cardSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'lowercase',
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  illustrationContainer: {
    position: 'absolute',
    top: -50,
    right: 10,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  illustrationText: {
    fontSize: 100, // Large emoji to act as 3D illustration
  }
});
