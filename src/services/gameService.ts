import AsyncStorage from "@react-native-async-storage/async-storage";

const LIMIT = 3;
const RESET_MS = 24 * 60 * 60 * 1000;

export type GameKey = "Sudoku" | "Zip" | "TicTacToe";

export interface GameState {
  playsLeft: number;
  lastReset: number;
}

export const getGameState = async (studentId: string, game: GameKey): Promise<GameState> => {
  try {
    const data = await AsyncStorage.getItem(`@game_${studentId}_${game}`);
    if (!data) return { playsLeft: LIMIT, lastReset: Date.now() };

    const parsed: GameState = JSON.parse(data);
    if (Date.now() - parsed.lastReset > RESET_MS) {
      return { playsLeft: LIMIT, lastReset: Date.now() };
    }
    return parsed;
  } catch {
    return { playsLeft: LIMIT, lastReset: Date.now() };
  }
};

export const consumePlay = async (studentId: string, game: GameKey): Promise<boolean> => {
  const state = await getGameState(studentId, game);
  if (state.playsLeft <= 0) return false;

  const newState = { ...state, playsLeft: state.playsLeft - 1 };
  await AsyncStorage.setItem(`@game_${studentId}_${game}`, JSON.stringify(newState));
  return true;
};

export const formatTimeLeft = (lastReset: number): string => {
  const diff = RESET_MS - (Date.now() - lastReset);
  if (diff <= 0) return "Ready";
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};
