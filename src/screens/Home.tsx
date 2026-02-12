import React, { useEffect, useState } from 'react';
import {
  Image,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Platform
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import CurrencyDisplay from '../components/CurrencyDisplay';
import XPProgressBar from '../components/XPProgressBar';
import DailyBonusModal from '../components/DailyBonusModal';
import { gameStateManager } from '../data/gameState';
import { GameState } from '../data/types';
import { RootStackParamList } from '../navigations/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'home'>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [gameState, setGameState] = useState<GameState>(gameStateManager.getState());
  const [showBonusModal, setShowBonusModal] = useState(false);
  const [boxOpened, setBoxOpened] = useState(false);
  
  // Animation for stats button
  const statsScale = useSharedValue(1);
  const statsOpacity = useSharedValue(1);
  
  useEffect(() => {
    // Pulse animation to indicate clickability
    statsScale.value = withRepeat(
      withSequence(
        withTiming(1.05, {
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
        })
      ),
      -1,
      false
    );
    
    // Subtle opacity animation
    statsOpacity.value = withRepeat(
      withSequence(
        withTiming(0.9, {
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
        })
      ),
      -1,
      false
    );
  }, []);
  
  const statsAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: statsScale.value }],
    opacity: statsOpacity.value,
  }));

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(setGameState);
    // Reset boxOpened when a new day starts (after 00:01)
    const checkNewDay = () => {
      const canCollect = gameStateManager.canCollectDailyReward();
      if (canCollect) {
        setBoxOpened(false);
      }
    };
    checkNewDay();
    const interval = setInterval(checkNewDay, 60000); // Check every minute
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const { economy } = gameState;
  const xpForNextLevel = gameStateManager.getXPForLevel(economy.level + 1);
  const canCollect = gameStateManager.canCollectDailyReward() && !boxOpened;

  const handleDailyBonusPress = () => {
    if (canCollect) {
      setShowBonusModal(true);
    }
  };

  const handleRewardCollected = () => {
    // Mark box as opened
    setBoxOpened(true);
    // Update game state after reward collection
    setGameState(gameStateManager.getState());
    // Mark daily reward as collected
    gameStateManager.collectDailyReward();
  };

  return (
    <ImageBackground
      source={require('../../assets/images/bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <SafeAreaProvider style={styles.container}>
        <SafeAreaView style={styles.safeContainer}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              
              <Animated.View style={statsAnimatedStyle}>
                <ImageBackground
                  source={require('../../assets/images/statistics.png')}
                  style={styles.statsButtonBg}
                  resizeMode="cover"
                >
                  <TouchableOpacity
                    style={styles.statsButton}
                    onPress={() => navigation.navigate('Stats')}
                    activeOpacity={0.8}
                  >                
                  </TouchableOpacity>
                </ImageBackground>
              </Animated.View>
             
              
              <CurrencyDisplay coins={economy.coins} gems={economy.gems} />
            </View>

            <View style={styles.xpShopRow}>
              <View style={styles.xpContainer}>
                <XPProgressBar
                  currentXP={economy.xp}
                  level={economy.level}
                  xpForNextLevel={xpForNextLevel}
                />
              </View>

              <TouchableOpacity
                style={styles.shopButton}
                onPress={() => navigation.navigate('Shop')}
                activeOpacity={0.8}
              >
                <ImageBackground
                  source={require('../../assets/images/home-screen/shop-bg.png')}
                  style={styles.shopButtonBg}
                  imageStyle={styles.shopButtonImage}
                  blurRadius={2}
                  resizeMode="cover"
                >
                  <View style={styles.shopButtonOverlay} />
                  <Text style={styles.shopButtonText}>Shop</Text>
                </ImageBackground>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.dailyBonusCard,
                !canCollect && styles.dailyBonusCardDisabled
              ]}
              onPress={handleDailyBonusPress}
              activeOpacity={canCollect ? 0.8 : 1}
              disabled={!canCollect}
            >

              <Image
                source={require('../../assets/images/daily-bonus/question.png')}
                style={styles.questionIcon}
                resizeMode="contain"
              />
              
              <Text style={styles.dailyBonusTitle}>Daily Bonus</Text>
              <Text style={styles.dailyBonusSubtitle}>
                {canCollect
                  ? 'Tap to collect!'
                  : boxOpened
                  ? 'Already collected today!'
                  : 'Come back tomorrow'}
              </Text>
              {gameState.dailyReward.currentStreak > 0 && (
                <Text style={styles.streakText}>
                  Streak: {gameState.dailyReward.currentStreak} days
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.gamesContainer}>
              <TouchableOpacity
                style={styles.gameCard}
                onPress={() => navigation.navigate('Roulette')}
                activeOpacity={0.8}
              >
                <ImageBackground
                  source={require('../../assets/images/roulette/roulette-icon.png')}
                  style={styles.gameCardBackground}
                  resizeMode="cover"
                >
                  <View style={styles.gameCardContent}>
                    <View style={styles.gameTitleContainer}>
                      <Text style={[styles.gameTitle, styles.gameTitleRoulette]}>Roulette</Text>
                      
                      <View style={styles.gameArrow}>
                        <LinearGradient
                          colors={['#5603A3', '#FCF300', '#9D3AFF']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.btnGradient}
                        >
                          <Text style={styles.gameArrowText}>Play</Text>
                        </LinearGradient>                        
                      </View>
                    </View>
                  </View>
                </ImageBackground>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.gameCard}
                onPress={() => navigation.navigate('TeenPatti')}
                activeOpacity={0.8}
              >
                <ImageBackground
                  source={require('../../assets/images/teen-patti/teen-patti.png')}
                  style={styles.gameCardBackground}
                  imageStyle={styles.gameCardImage}
                  resizeMode="cover"
                >
                  <View style={styles.gameCardContent}>
                    <View style={styles.gameTitleContainer}>
                      <Text style={[styles.gameTitle, styles.gameTitleTeenPatti]}>Teen Patti</Text>
                      <View style={styles.gameArrow}>
                        <LinearGradient
                          colors={['#5603A3', '#FCF300', '#9D3AFF']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.btnGradient}
                        >
                          <Text style={styles.gameArrowText}>Play</Text>
                        </LinearGradient>  
                      </View>
                    </View>
                  </View>
                </ImageBackground>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.gameCard}
                onPress={() => navigation.navigate('WheelOfFortune')}
                activeOpacity={0.8}
              >
                <ImageBackground
                  source={require('../../assets/images/wheel/wheel-btn.png')}
                  style={styles.gameCardBackground}
                  imageStyle={styles.gameCardImage}
                  resizeMode="cover"
                >
                  <View style={styles.gameCardContent}>
                    <View style={styles.gameTitleContainer}>
                      <Text style={[styles.gameTitle, styles.gameTitleWheel]}>Wheel of{'\n'}Fortune</Text>
                      <View style={styles.gameArrow}>
                        <LinearGradient
                          colors={['#5603A3', '#FCF300', '#9D3AFF']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.btnGradient}
                        >
                          <Text style={styles.gameArrowText}>Play</Text>
                        </LinearGradient>  
                      </View>
                    </View>
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>

      <DailyBonusModal
        visible={showBonusModal}
        onClose={() => setShowBonusModal(false)}
        onRewardCollected={handleRewardCollected}
      />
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
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsButton: {
    minWidth: 40,
    minHeight: 40,
  },
  statsButtonBg: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },

  dailyBonusCard: {
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderRadius: 16,
    padding: 20,
    marginVertical: 16,
    borderWidth: 2,
    borderColor: '#7A05E6',
    alignItems: 'center',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  dailyBonusCardDisabled: {
    opacity: 0.5,
    borderColor: '#666666',
  },

  questionIcon: {
    position: 'absolute',
    right: 0,
    top: -10,
    transform: [{ translateY: -15 }],
    width: 150,
    height: 150,
  },
  dailyBonusTitle: {
    fontFamily: 'SUSE',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FCF300',
    marginBottom: 8,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 10,
    letterSpacing: 1,
  },
  dailyBonusSubtitle: {
    fontSize: 14,
    color: '#FCF300',
    marginBottom: 4,
    textAlign: 'center',
    fontWeight: '600',
    fontFamily: 'SUSE',
    textShadowColor: '#FCF300',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  streakText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FCF300',
    marginTop: 4,
    fontWeight: '600',
    textShadowColor: '#FCF300',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  gamesContainer: {
    gap: 12,
  },
  gameCard: {
    backgroundColor: 'rgba(86, 3, 163, 0.6)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#fcf400a0',
    height: 150,
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  gameCardBackground: {
    height: '100%',
  },
  gameCardImage: {
    opacity: 0.8,
  },
  gameCardContent: {
    height: '100%',
    paddingVertical: 10,
    paddingHorizontal: 20
  },
  gameTitleContainer: {
    justifyContent: 'flex-end',
    flex: 1
  },
  gameTitle: {
    position: 'absolute',
    fontFamily: 'Pacifico',
    fontSize: 36,
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  gameTitleRoulette: {
    fontSize: 50,
    color: '#5603A3',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 1,
    top: 0,
    left: 0,
    transform: [{ rotate: '10deg' }],
  },
  gameTitleTeenPatti: {
    fontSize: 50,
    top: 10,
    left: 50,
    transform: [{ rotate: '-5deg' }],
  },
  gameTitleWheel: {
    color: '#5603A3',
  },
  gameArrow: {
    alignSelf: 'flex-end',
    borderRadius: 40,
    borderWidth: 1,
    borderColor: '#FCF300',
  },
  btnGradient: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  gameArrowText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    color: '#512500',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    paddingHorizontal: 40,
    paddingVertical: 8,
  },
  btnCover: {
    marginTop: 24,
    position: 'relative',
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderColor: '#7A05E6',
    borderRadius: 12,
    borderWidth: 2,
    minHeight: 48,
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#8B2FE8',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  xpShopRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  xpContainer: {
    flex: 1,
  },
  shopButton: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#7A05E6',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
    minWidth: 100,
  },
  shopButtonBg: {
    width: '100%',
    minHeight: 60,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  shopButtonImage: {
    borderRadius: 10,
  },
  shopButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 10,
  },
  shopButtonText: {
    textTransform: 'uppercase',
    fontSize: 20,
    fontFamily: 'Pacifico',
    fontWeight: 'bold',
    color: '#FCF300',
    textAlign: 'center',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    letterSpacing: 1,
    zIndex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
});
