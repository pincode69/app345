import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { gameStateManager } from '../data/gameState';

type XPProgressBarProps = {
  currentXP: number;
  level: number;
  xpForNextLevel: number;
};

export default function XPProgressBar({ currentXP, level, xpForNextLevel }: XPProgressBarProps) {
  const xpForCurrentLevel = level > 0 ? gameStateManager.getXPForLevel(level) : 0;
  const xpInCurrentLevel = currentXP - xpForCurrentLevel;
  const progress = xpForNextLevel > 0 ? Math.min(xpInCurrentLevel / xpForNextLevel, 1) : 0;
  const progressPercent = progress * 100;

  return (
    <View style={styles.container}>
      <View style={styles.levelContainer}>
        <Text style={styles.levelText}>Level {level}</Text>
        <Text style={styles.xpText}>
          {xpInCurrentLevel.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <LinearGradient
            colors={['#5603A3', '#7A05E6', '#9D3AFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  levelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelText: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#9D3AFF',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  xpText: {
    fontSize: 14,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    opacity: 0.8,
  },
  progressBarContainer: {
    width: '100%',
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: 'rgba(86, 3, 163, 0.3)',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#7A05E6',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
});

