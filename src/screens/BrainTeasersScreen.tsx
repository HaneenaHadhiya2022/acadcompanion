import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from "react-native";
import { CheckCircle2, ChevronLeft } from "lucide-react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

type Props = NativeStackScreenProps<RootStackParamList, "BrainTeasers">;

export default function BrainTeasersScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Custom Header for Back Button (since we're overriding default background behavior) */}
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={28} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Connect over fun, daily games</Text>
          <Text style={styles.subtitle}>
            Prep your mind for the workday and compare results.
          </Text>
        </View>

        {/* Sudoku */}
        <View style={styles.gameSection}>
          <View style={styles.bannerContainer}>
            <LinearGradient
              colors={['#D1FAE5', '#A7F3D0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bannerBackground}
            >
               {/* Decorative grid lines */}
               <View style={[styles.decoLine, { top: 20, transform: [{rotate: '-15deg'}] }]} />
               <View style={[styles.decoLine, { top: 70, transform: [{rotate: '10deg'}] }]} />
               <View style={styles.decoNum}><Text style={styles.decoNumText}>3</Text></View>
               <View style={[styles.decoNum, { left: "60%", top: 20 }]}><Text style={styles.decoNumText}>2</Text></View>
            </LinearGradient>
            
            <View style={styles.cardOverlay}>
              <View style={[styles.gameIconBox, { backgroundColor: '#A7F3D0' }]}>
                {/* Simulated Mini Sudoku Box Icon */}
                <View style={[styles.miniGrid, { borderColor: '#10B981' }]}>
                   <View style={styles.miniGridRow}>
                      <View style={[styles.miniGridCell, {backgroundColor: '#6EE7B7', borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#10B981'}]}><Text style={styles.miniGridText}>1</Text></View>
                      <View style={[styles.miniGridCell, {borderBottomWidth: 1, borderColor: '#10B981'}]}></View>
                   </View>
                   <View style={styles.miniGridRow}>
                      <View style={[styles.miniGridCell, {borderRightWidth: 1, borderColor: '#10B981'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#6EE7B7'}]}><Text style={styles.miniGridText}>2</Text></View>
                   </View>
                </View>
              </View>
              <View style={styles.gameInfo}>
                <Text style={styles.gameTitle}>Mini Sudoku <Text style={styles.gameId}>#217</Text></Text>
                <Text style={styles.gameMeta}>Mar 16 · 1h left</Text>
              </View>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#2E8B57' }]}
                onPress={() => navigation.navigate("Sudoku")}
              >
                <Text style={styles.actionButtonText}>Solve</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.description}>
            Good for fans of the classic Sudoku puzzles.
          </Text>
          <View style={styles.divider} />
        </View>

        {/* Zip */}
        <View style={styles.gameSection}>
          <View style={styles.bannerContainer}>
            <LinearGradient
              colors={['#FFEDD5', '#F97316']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bannerBackground}
            >
               {/* Decorative path lines */}
               <View style={[styles.decoLine, { top: 40, transform: [{rotate: '30deg'}], backgroundColor: '#FFF', opacity: 0.2, height: 4 }]} />
               <View style={[styles.decoCircle, { right: 40, top: 10 }]} />
               <View style={[styles.decoCircle, { left: 40, top: 60, width: 40, height: 40, borderRadius: 20 }]} />
            </LinearGradient>
            
            <View style={styles.cardOverlay}>
              <View style={[styles.gameIconBox, { backgroundColor: '#FED7AA' }]}>
                {/* Fake Zip Icon */}
                <View style={styles.zipIconContainer}>
                   <View style={styles.zipDotTopLeft} />
                   <View style={styles.zipDotBottomRight} />
                   <CheckCircle2 size={24} color="#15803D" fill="#DCFCE7" />
                </View>
              </View>
              <View style={styles.gameInfo}>
                <Text style={styles.gameTitle}>Zip <Text style={styles.gameId}>#364</Text></Text>
                <Text style={styles.gameMeta}>Monday, Mar 16</Text>
              </View>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#C2410C' }]}
                onPress={() => navigation.navigate("Zip")} 
              >
                <Text style={styles.actionButtonText}>Solve</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.description}>
            Use your pathfinding skills to move through the grid.
          </Text>
          <View style={styles.divider} />
        </View>

        {/* Queens -> Tic-Tac-Toe */}
        <View style={styles.gameSection}>
          <View style={styles.bannerContainer}>
            <LinearGradient
              colors={['#93C5FD', '#FCD34D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bannerBackground}
            >
               {/* Pattern */}
               <View style={[styles.decoLine, { top: 30, backgroundColor: '#000', opacity: 0.1 }]} />
               <View style={[styles.decoLine, { top: 60, transform: [{rotate: '45deg'}], backgroundColor: '#000', opacity: 0.1 }]} />
            </LinearGradient>
            
            <View style={styles.cardOverlay}>
              <View style={[styles.gameIconBox, { backgroundColor: '#E0E7FF' }]}>
                {/* Simulated colorful grid icon */}
                <View style={[styles.miniGrid, { borderColor: '#000', borderWidth: 1 }]}>
                   <View style={styles.miniGridRow}>
                      <View style={[styles.miniGridCell, {backgroundColor: '#C4B5FD', borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#000'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#FDE047', borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#000'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#93C5FD', borderBottomWidth: 1, borderColor: '#000'}]}></View>
                   </View>
                   <View style={styles.miniGridRow}>
                      <View style={[styles.miniGridCell, {backgroundColor: '#A7F3D0', borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#000'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#FCA5A5', borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#000'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#FDE047', borderBottomWidth: 1, borderColor: '#000'}]}></View>
                   </View>
                   <View style={styles.miniGridRow}>
                      <View style={[styles.miniGridCell, {backgroundColor: '#93C5FD', borderRightWidth: 1, borderColor: '#000'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#C4B5FD', borderRightWidth: 1, borderColor: '#000'}]}></View>
                      <View style={[styles.miniGridCell, {backgroundColor: '#A7F3D0'}]}></View>
                   </View>
                </View>
              </View>
              <View style={styles.gameInfo}>
                <Text style={styles.gameTitle}>Tic-Tac-Toe <Text style={styles.gameId}>#685</Text></Text>
                <Text style={styles.gameMeta}>Mar 16 · 1h left</Text>
              </View>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#6B21A8' }]}
                onPress={() => navigation.navigate("TicTacToe")}
              >
                <Text style={styles.actionButtonText}>Solve</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.description}>
            Use your logic skills to place your symbols and beat the AI.
          </Text>
          <View style={styles.divider} />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  navHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
    marginLeft: -4, // Counteract default padding to align left
  },
  container: {
    paddingBottom: 40,
    backgroundColor: '#fff', 
  },
  header: {
    marginBottom: 24,
    marginTop: 8,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    color: "#64748B",
    lineHeight: 20,
  },
  
  gameSection: {
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  bannerContainer: {
    height: 140, // Container total height allows absolute card to stay inside layout flow
    marginBottom: 8,
    position: 'relative',
  },
  bannerBackground: {
    position: 'absolute',
    top: 0,
    left: -16,
    right: -16, // Bleed to edges visually
    height: 110,
    overflow: 'hidden',
  },
  cardOverlay: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: Platform.OS === 'android' ? 1 : 0,
    borderColor: '#F1F5F9', // Fallback for android shadow
  },
  gameIconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 2,
  },
  gameId: {
    fontWeight: "400",
    color: "#64748B",
  },
  gameMeta: {
    fontSize: 13,
    color: "#64748B",
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: "600",
  },
  actionButtonOutline: {
    paddingVertical: 7,
    paddingHorizontal: 17,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    backgroundColor: '#fff',
  },
  actionButtonOutlineText: {
    fontSize: 15,
    fontWeight: "600",
  },
  description: {
    fontSize: 14.5,
    color: "#334155",
    marginBottom: 20,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginHorizontal: -16, // Bleed to edges
  },

  // Decorators for the banners
  decoLine: {
    position: 'absolute',
    left: -50,
    right: -50,
    height: 1.5,
    backgroundColor: '#000',
    opacity: 0.1,
  },
  decoCircle: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    opacity: 0.15,
  },
  decoNum: {
    position: 'absolute',
    top: 50,
    left: "20%",
  },
  decoNumText: {
    fontSize: 48,
    fontWeight: "800",
    color: '#000',
    opacity: 0.1,
    transform: [{rotate: '15deg'}]
  },

  // Mini grids and icons
  miniGrid: {
    width: 36,
    height: 36,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 1,
  },
  miniGridRow: {
    flex: 1,
    flexDirection: 'row',
  },
  miniGridCell: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniGridText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },
  zipIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#FFEDD5',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  zipDotTopLeft: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F97316',
    opacity: 0.5,
  },
  zipDotBottomRight: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F97316',
    opacity: 0.5,
  }
});
