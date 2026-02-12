import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import CurrencyDisplay from '../components/CurrencyDisplay';
import { gameStateManager } from '../data/gameState';
import { GameState } from '../data/types';
import {
  WHEEL_SECTORS,
  spinWheel,
  createWheelSpin,
  canSpinFree,
  getTimeUntilNextSpin,
} from '../gameLogic/wheelOfFortune';
import { RootStackParamList } from '../navigations/types';
import { BackIcon } from '../components/icons/BackIcon';
import { TimeIcon } from '../components/icons/TimeIcon';
import { SoonIcon } from '../components/icons/SoonIcon';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'WheelOfFortune'>;

export default function WheelOfFortuneScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [gameState, setGameState] = useState<GameState>(gameStateManager.getState());
  const [isSpinning, setIsSpinning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const wheelRotation = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);
  const [winningSector, setWinningSector] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(setGameState);
    
    const interval = setInterval(() => {
      const lastSpinTime = gameState.wheelSpins[0]?.timestamp 
        ? new Date(gameState.wheelSpins[0].timestamp) 
        : undefined;
      const remaining = getTimeUntilNextSpin(lastSpinTime, 4);
      setTimeRemaining(remaining);
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [gameState.wheelSpins, gameState.shopState.freeWheelSpins]);

  const formatTime = (ms: number): string => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const freeSpinsAvailable = gameStateManager.getFreeWheelSpins();
  const canSpinByCooldown = canSpinFree(
    gameState.wheelSpins[0]?.timestamp 
      ? new Date(gameState.wheelSpins[0].timestamp) 
      : undefined,
    4
  );
  const canSpin = canSpinByCooldown || freeSpinsAvailable > 0;

  const handleSpin = () => {
    if (isSpinning || !canSpin) return;
    
    // Use free spin if available, otherwise use cooldown
    const usedFreeSpin = !canSpinByCooldown && freeSpinsAvailable > 0;
    if (usedFreeSpin) {
      gameStateManager.useFreeWheelSpin();
    }

    setIsSpinning(true);
    setWinningSector(null);
    overlayOpacity.value = 0;

    const sector = spinWheel(WHEEL_SECTORS);
    const sectorIndex = WHEEL_SECTORS.findIndex(s => s.id === sector.id);

    const fullRotations = 360*5;
    const randomAngle = Math.floor(Math.random() * (41 - 4 + 1)) + 4;
    const finalRotation = 270 + sector.angle.from + randomAngle + fullRotations;


    wheelRotation.value = withTiming(
      finalRotation,
      {
        duration: 4200,
        easing: Easing.out(Easing.cubic),
      }
    );

    setTimeout(() => {
      gameStateManager.addCoins(sector.value);
      gameStateManager.addXP(5);

      const spinResult = createWheelSpin(sector);
      gameStateManager.addWheelSpin(spinResult);
      gameStateManager.recordWheelSpin(sector.value);

      setWinningSector(sectorIndex);
      setIsSpinning(false);
      setGameState(gameStateManager.getState());

      // Reset wheel to starting position (0 degrees)
      wheelRotation.value = withTiming(0, { 
        duration: 500, 
        easing: Easing.out(Easing.quad) 
      });

      // Show overlay after wheel resets
      setTimeout(() => {
        overlayOpacity.value = withTiming(1, { duration: 300 });
      }, 500);
    }, 4200);
  };

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${wheelRotation.value}deg` }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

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
          <CurrencyDisplay coins={gameState.economy.coins} gems={gameState.economy.gems} />
        </View>

        <View style={styles.content}>
          <View style={styles.wheelContainer}>
            <Animated.View style={[styles.wheel, wheelStyle]}>
              <Image
                source={require('../../assets/images/wheel/wheel.png')}
                style={styles.wheelImage}
                resizeMode="contain"
              />
            </Animated.View>
            
            <View style={styles.pointer} />

            {winningSector !== null && (
              <Animated.View style={[styles.resultContainer, overlayStyle]}>
                <Text style={styles.resultTitle}>🎉 You Won!</Text>
                <Text style={styles.resultAmount}>
                  {WHEEL_SECTORS[winningSector].value.toLocaleString()} coins
                </Text>
              </Animated.View>
            )}
          </View>

          {freeSpinsAvailable > 0 && (
            <View style={styles.freeSpinsContainer}>
              <Text style={styles.freeSpinsText}>
                Free Spins Available: {freeSpinsAvailable}
              </Text>
            </View>
          )}

          {!canSpinByCooldown && timeRemaining > 0 && freeSpinsAvailable === 0 && (
            
              <ImageBackground
                source={require('@assets/images/gems-bg.png')}
                style={styles.gemsBg}
                // imageStyle={styles.shopButtonImage}
                // blurRadius={2}
                resizeMode="cover"
              >
                <View style={styles.cooldownContainer}>
                  <Text style={styles.cooldownTitle}>Next Free Spin In:</Text>
                  <Text style={styles.cooldownTime}>{formatTime(timeRemaining)}</Text>
                  {/* <View style={styles.cooldownIcon}><TimeIcon color="#8B2FE8" /></View> */}
                  {/* <View style={styles.cooldownIcon2}><SoonIcon color="#8B2FE8" /></View> */}
                </View>
              </ImageBackground>
            
          )}

          <TouchableOpacity 
            style={[
              styles.spinButton,
              (isSpinning || !canSpin) && styles.spinButtonDisabled
            ]} 
            onPress={handleSpin}
            disabled={isSpinning || !canSpin}
          >
            <LinearGradient
              colors={['#5603A3', '#7A05E6', '#9D3AFF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btnGradient}
            >
              <View style={styles.line} />
              <Text style={styles.spinButtonText}>
                {isSpinning 
                  ? 'Spinning...' 
                  : canSpin 
                    ? freeSpinsAvailable > 0 
                      ? `Spin Free (${freeSpinsAvailable} left)` 
                      : 'Spin Free'
                    : 'Spin (Cooldown)'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {gameState.wheelSpins.length > 0 && (
            <View style={styles.historyContainer}>
              <Text style={styles.historyTitle}>Recent Spins</Text>
              {gameState.wheelSpins.slice(0, 5).map((spin, index) => (
                <View key={index} style={styles.historyItem}>
                  <Text style={styles.historyText}>
                    {spin.reward.toLocaleString()} coins
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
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
  },
  backButton: {
     width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  wheelContainer: {
    width: 300,
    height: 300,
    position: 'relative',
    marginBottom: 40,
    alignSelf: 'center',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 15,
  },
  wheel: {
    width: '100%',
    height: '100%',
    borderRadius: 150,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 3,
    borderColor: '#8B2FE8',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
  },
  wheelImage: {
    width: '100%',
    height: '100%',
  },
  pointer: {
    position: 'absolute',
    top: -10,
    left: '50%',
    marginLeft: -10,
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 24,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#9D3AFF',
    zIndex: 10,
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 5,
  },
  resultContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    borderRadius: 150,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    borderWidth: 3,
    borderColor: '#9D3AFF',
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 20,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#9D3AFF',
    marginBottom: 12,
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    letterSpacing: 1,
  },
  resultAmount: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textShadowColor: '#8B2FE8',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 0.5,
  },
  freeSpinsContainer: {
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#8B2FE8',
    alignItems: 'center',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },
  freeSpinsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#9D3AFF',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    letterSpacing: 0.5,
  },
  gemsBg: {
  },
  cooldownContainer: {
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  cooldownIcon: {
    position: 'absolute',
    right: 40,
    top: 20,
    transform: [{rotate: '25deg'}],
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 5,
  },
  cooldownIcon2: {
    position: 'absolute',
    left: 50,
    bottom: 20,
    transform: [{rotate: '-15deg'}],
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 5,
  },
  cooldownTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 10,
    textShadowColor: '#8B2FE8',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  cooldownTime: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
    letterSpacing: 2,
  },
  spinButton: {
    borderRadius: 40,
    borderColor: '#8B2FE8',
    borderWidth: 2,
    marginHorizontal: 20,
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  spinButtonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0.3,
  },
  btnGradient: {
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  line: {
    marginHorizontal: 18,
    borderTopWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  spinButtonText: {
    fontSize: 18,
    fontWeight: '900',
    textTransform: 'uppercase',
    paddingHorizontal: 20,
    paddingVertical: 18,
    textAlign: 'center',
    fontFamily: 'Pacifico',

    color: '#FCF300',
    marginBottom: 8,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  historyContainer: {
    marginTop: 24,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#ffffffa7',
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: 'rgba(86, 3, 163, 0.15)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#7A05E6',
    shadowColor: '#7A05E6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  historyText: {
    fontSize: 15,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: '#8B2FE8',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
    letterSpacing: 0.5,
  },
});

