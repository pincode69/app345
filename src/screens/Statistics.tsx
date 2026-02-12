import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { gameStateManager } from '../data/gameState';
import { GameState, GameStats } from '../data/types';
import { RootStackParamList } from '../navigations/types';
import { BackIcon } from '../components/icons/BackIcon';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Stats'>;

export default function StatisticsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [gameState, setGameState] = useState<GameState>(gameStateManager.getState());

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(setGameState);
    return unsubscribe;
  }, []);

  const handleClear = () => {
    Alert.alert(
      'Clear Statistics',
      'Are you sure you want to clear all statistics? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            gameStateManager.clearStats();
            Alert.alert('Success', 'All statistics have been cleared.');
          },
        },
      ]
    );
  };

  const StatRow = ({ label, value }: { label: string; value: number | null | undefined }) => {
    // Handle null, undefined, NaN, and Infinity values
    let displayValue: number = 0;
    if (value !== null && value !== undefined && typeof value === 'number') {
      if (isNaN(value) || !isFinite(value)) {
        displayValue = 0;
      } else {
        displayValue = value;
      }
    }
    
    return (
      <View style={styles.statRow}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{displayValue.toLocaleString()}</Text>
      </View>
    );
  };

  const StatSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );

  // Safely get stats with fallbacks
  const getSafeStats = (): GameStats => {
    const currentStats = gameState.stats;
    if (!currentStats) {
      return gameStateManager.getStats();
    }
    return {
      ...currentStats,
      rouletteStats: currentStats.rouletteStats || {
        spins: 0,
        wins: 0,
        losses: 0,
        totalBets: 0,
        totalWins: 0,
        biggestWin: 0,
      },
      blackjackStats: currentStats.blackjackStats || {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        pushes: 0,
        blackjacks: 0,
        totalBets: 0,
        totalWins: 0,
        biggestWin: 0,
      },
      wheelOfFortuneStats: currentStats.wheelOfFortuneStats || {
        spins: 0,
        totalWins: 0,
        biggestWin: 0,
      },
      teenPattiStats: currentStats.teenPattiStats || {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        ties: 0,
        totalBets: 0,
        totalWins: 0,
        biggestWin: 0,
      },
      difficultyStats: currentStats.difficultyStats || {
        easy: { played: 0, won: 0, bestTime: Infinity },
        medium: { played: 0, won: 0, bestTime: Infinity },
        hard: { played: 0, won: 0, bestTime: Infinity },
      },
    };
  };

  const stats = getSafeStats();

  return (
    <ImageBackground
      source={require('../../assets/images/bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <SafeAreaProvider style={styles.container}>
        <SafeAreaView style={styles.safeContainer}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <BackIcon />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Statistics</Text>
            <TouchableOpacity
              style={[styles.actionButton, styles.clearButton]}
              onPress={handleClear}
            >
              <Text style={styles.actionButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Overall Statistics */}
            <StatSection title="Overall Statistics">
              <StatRow label="Games Played" value={stats.gamesPlayed} />
              <StatRow label="Games Won" value={stats.gamesWon} />
              <StatRow label="Games Lost" value={stats.gamesLost} />
              <StatRow label="Win Rate" value={stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0} />
              <StatRow label="Best Score" value={stats.bestScore} />
              <StatRow label="Fastest Time" value={stats.fastestTime === Infinity ? 0 : stats.fastestTime} />
              <StatRow label="Total Coins Earned" value={stats.totalCoinsEarned} />
              <StatRow label="Total Tubes Completed" value={stats.totalTubesCompleted} />
              <StatRow label="Perfect Games" value={stats.perfectGames} />
              <StatRow label="Current Win Streak" value={stats.currentWinStreak} />
              <StatRow label="Longest Win Streak" value={stats.longestWinStreak} />
            </StatSection>

            {/* Roulette Statistics */}
            <StatSection title="Roulette">
              <StatRow label="Spins" value={stats.rouletteStats.spins} />
              <StatRow label="Wins" value={stats.rouletteStats.wins} />
              <StatRow label="Losses" value={stats.rouletteStats.losses} />
              <StatRow label="Win Rate" value={stats.rouletteStats.spins > 0 ? Math.round((stats.rouletteStats.wins / stats.rouletteStats.spins) * 100) : 0} />
              <StatRow label="Total Bets" value={stats.rouletteStats.totalBets} />
              <StatRow label="Total Wins" value={stats.rouletteStats.totalWins} />
              <StatRow label="Biggest Win" value={stats.rouletteStats.biggestWin} />
            </StatSection>

            {/* Wheel of Fortune Statistics */}
            <StatSection title="Wheel of Fortune">
              <StatRow label="Spins" value={stats.wheelOfFortuneStats.spins} />
              <StatRow label="Total Wins" value={stats.wheelOfFortuneStats.totalWins} />
              <StatRow label="Biggest Win" value={stats.wheelOfFortuneStats.biggestWin} />
            </StatSection>

            {/* Teen Patti Statistics */}
            <StatSection title="Teen Patti">
              <StatRow label="Games Played" value={stats.teenPattiStats.gamesPlayed} />
              <StatRow label="Wins" value={stats.teenPattiStats.wins} />
              <StatRow label="Losses" value={stats.teenPattiStats.losses} />
              <StatRow label="Ties" value={stats.teenPattiStats.ties} />
              <StatRow label="Win Rate" value={stats.teenPattiStats.gamesPlayed > 0 ? Math.round((stats.teenPattiStats.wins / stats.teenPattiStats.gamesPlayed) * 100) : 0} />
              <StatRow label="Total Bets" value={stats.teenPattiStats.totalBets} />
              <StatRow label="Total Wins" value={stats.teenPattiStats.totalWins} />
              <StatRow label="Biggest Win" value={stats.teenPattiStats.biggestWin} />
            </StatSection>

            {/* Difficulty Statistics */}
            <StatSection title="Difficulty Statistics">
              <Text style={styles.difficultySubtitle}>Easy</Text>
              <StatRow label="Played" value={stats.difficultyStats.easy.played} />
              <StatRow label="Won" value={stats.difficultyStats.easy.won} />
              <StatRow label="Best Time" value={stats.difficultyStats.easy.bestTime === Infinity ? 0 : stats.difficultyStats.easy.bestTime} />
              
              <Text style={styles.difficultySubtitle}>Medium</Text>
              <StatRow label="Played" value={stats.difficultyStats.medium.played} />
              <StatRow label="Won" value={stats.difficultyStats.medium.won} />
              <StatRow label="Best Time" value={stats.difficultyStats.medium.bestTime === Infinity ? 0 : stats.difficultyStats.medium.bestTime} />
              
              <Text style={styles.difficultySubtitle}>Hard</Text>
              <StatRow label="Played" value={stats.difficultyStats.hard.played} />
              <StatRow label="Won" value={stats.difficultyStats.hard.won} />
              <StatRow label="Best Time" value={stats.difficultyStats.hard.bestTime === Infinity ? 0 : stats.difficultyStats.hard.bestTime} />
            </StatSection>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(10, 10, 10, 0.7)',
  },
  container: {
    flex: 1,
  },
  safeContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Pacifico',
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    letterSpacing: 1,
    flex: 1,
    textAlign: 'center',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 2,
    minWidth: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButton: {
    borderColor: '#EE4266',
    backgroundColor: 'rgba(238, 66, 102, 0.2)',
  },
  actionButtonText: {
    fontSize: 14,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    paddingBottom: 20,
  },
  section: {
    marginBottom: 20,
    backgroundColor: 'rgba(10, 10, 10, 0.8)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#7A05E6',
    ...Platform.select({
      ios: {
        shadowColor: '#9D3AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'Pacifico',
    color: '#FCF300',
    marginBottom: 16,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    letterSpacing: 1,
  },
  sectionContent: {
    gap: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderRadius: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#7A05E6',
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    flex: 1,
    opacity: 0.9,
  },
  statValue: {
    fontSize: 16,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    minWidth: 100,
    textAlign: 'right',
  },
  difficultySubtitle: {
    fontSize: 18,
    fontFamily: 'Pacifico',
    color: '#9D3AFF',
    marginTop: 12,
    marginBottom: 8,
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});

