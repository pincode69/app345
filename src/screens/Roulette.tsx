import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import CurrencyDisplay from '../components/CurrencyDisplay';
import RouletteWheel, { RouletteWheelRef } from '../components/RouletteWheel';
import { GameState, RouletteBet, BetType, RouletteNumber } from '../data/types';
import {
  createBet,
  calculateRouletteWin,
  getNumberColor,
} from '../gameLogic/roulette';
import { RootStackParamList } from '../navigations/types';
import { BackIcon } from '../components/icons/BackIcon';
import Chip from '../components/Chip';
import RouletteTable from '../components/RouletteTable';
import { gameStateManager } from '../data/gameState';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Roulette'>;

const CHIP_VALUES = [10, 50, 100, 500, 1000];

export default function RouletteScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [gameState, setGameState] = useState<GameState>(gameStateManager.getState());
  const [selectedChip, setSelectedChip] = useState<number>(CHIP_VALUES[0]);
  const [bets, setBets] = useState<RouletteBet[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<RouletteNumber | null>(null);

  const wheelRef = useRef<RouletteWheelRef>(null);

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(setGameState);
    return unsubscribe;
  }, []);

  const addBet = (type: BetType, number?: RouletteNumber) => {
    if (isSpinning) return;

    const bet = createBet(type, selectedChip, number);
    const totalBetAmount = bets.reduce((sum, b) => sum + b.amount, 0) + bet.amount;

    if (totalBetAmount > gameState.economy.coins) return;

    setBets([...bets, bet]);
  };

  const clearBets = () => setBets([]);
  const undoLastBet = () => setBets(bets.slice(0, -1));

  const placeBets = () => {
    const totalBet = bets.reduce((sum, bet) => sum + bet.amount, 0);
    if (gameStateManager.spendCoins(totalBet)) return true;
    return false;
  };

  const handleSpinComplete = (winningNumber: RouletteNumber) => {
    const totalBet = bets.reduce((sum, bet) => sum + bet.amount, 0);
    const totalWin = calculateRouletteWin(bets, winningNumber);

    if (totalWin > 0) {
      gameStateManager.addCoins(totalWin);
      gameStateManager.addXP(10);
      gameStateManager.updateAchievement('first_win', 1);
    }

    gameStateManager.updateAchievement('ten_spins', gameState.rouletteHistory.length + 1);

    const spinResult = {
      number: winningNumber,
      timestamp: new Date(),
      bets: [...bets],
      totalWin,
    };

    gameStateManager.addRouletteSpin(spinResult);
    gameStateManager.recordRouletteSpin(totalBet, totalWin);

    setLastResult(winningNumber);
    setBets([]);
    setIsSpinning(false);
  };

  const spin = () => {
    if (isSpinning || bets.length === 0) return;
    if (!placeBets()) return;

    setIsSpinning(true);
    wheelRef.current?.spin();
  };

  const totalBetAmount = bets.reduce((sum, bet) => sum + bet.amount, 0);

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

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <RouletteWheel
            ref={wheelRef}
            onResult={handleSpinComplete}
          />

          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.clearButton,
                (isSpinning || bets.length === 0) && styles.buttonDisabled,
              ]}
              onPress={clearBets}
              disabled={isSpinning || bets.length === 0}
              activeOpacity={0.7}
            >
              <Text style={styles.actionButtonText}>Clear</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.undoButton,
                (isSpinning || bets.length === 0) && styles.buttonDisabled,
              ]}
              onPress={undoLastBet}
              disabled={isSpinning || bets.length === 0}
              activeOpacity={0.7}
            >
              <Text style={styles.actionButtonText}>Undo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.spinButton,
                styles.spinButtonStyle,
                (isSpinning || bets.length === 0) && styles.buttonDisabled,
              ]}
              onPress={spin}
              disabled={isSpinning || bets.length === 0}
              activeOpacity={0.7}
            >
              <Text style={styles.spinButtonText}>
                {isSpinning ? 'Spinning...' : 'Spin'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.chipSelection}>
            <Text style={styles.sectionTitle}>Select Chip</Text>
            <View style={styles.chipsRow}>
              {CHIP_VALUES.map((value) => (
                <Chip
                  key={value}
                  value={value}
                  color={selectedChip === value ? '#FFFF00' : '#FF00FF'}
                  selected={selectedChip === value}
                  onPress={() => setSelectedChip(value)}
                  size="small"
                />
              ))}
            </View>
          </View>

          <View style={styles.tableContainer}>
            <RouletteTable
              bets={bets}
              selectedChip={selectedChip}
              isSpinning={isSpinning}
              onBet={addBet}
            />
          </View>

          {bets.length > 0 && (
            <View style={styles.betsContainer}>
              <Text style={styles.sectionTitle}>
                Current Bets ({bets.length}) - Total: {totalBetAmount}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {bets.map((bet) => (
                  <View key={bet.id} style={styles.betChip}>
                    <Text style={styles.betText}>
                      {bet.type} {bet.number !== undefined ? bet.number : ''}
                    </Text>
                    <Text style={styles.betAmount}>{bet.amount}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {gameState.rouletteHistory.length > 0 && (
            <View style={styles.historyContainer}>
              <Text style={styles.sectionTitle}>Recent Spins</Text>
              <View style={styles.historyRow}>
                {gameState.rouletteHistory.slice(0, 10).map((spin, index) => (
                  <View
                    key={index}
                    style={[
                      styles.historyNumber,
                      {
                        backgroundColor:
                          getNumberColor(spin.number) === 'red'
                            ? 'rgba(255,0,0,0.3)'
                            : getNumberColor(spin.number) === 'black'
                            ? 'rgba(0,0,0,0.5)'
                            : 'rgba(0,255,0,0.3)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.historyNumberText,
                        {
                          color: getNumberColor(spin.number) === 'green' ? '#0F0' : '#FFF',
                        },
                      ]}
                    >
                      {spin.number}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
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
  },
  header: {
    paddingHorizontal: 16,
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
    paddingHorizontal: 16,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  tableContainer: {
    marginVertical: 16,
  },
  chipSelection: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FCF300',
    marginBottom: 12,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 6,
    letterSpacing: 0.5,
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  quickBets: {
    marginVertical: 16,
  },
  quickBetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  quickBetButton: {
    flex: 1,
  },
  betsContainer: {
    marginVertical: 12,
  },
  betChip: {
    backgroundColor: 'rgba(86, 3, 163, 0.3)',
    borderRadius: 12,
    padding: 10,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#7A05E6',
    minWidth: 80,
    alignItems: 'center',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
  betText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  betAmount: {
    fontSize: 14,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButton: {
    backgroundColor: 'rgba(238, 66, 102, 0.2)',
    borderColor: '#EE4266',
    shadowColor: '#EE4266',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
  },
  undoButton: {
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderColor: '#7A05E6',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
  },
  spinButton: {
    flex: 2,
  },
  spinButtonStyle: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FCF300',
    backgroundColor: 'rgba(86, 3, 163, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FCF300',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
  },
  actionButtonText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  spinButtonText: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  historyContainer: {
    marginTop: 16,
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#7A05E6',
  },
  historyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  historyNumber: {
    width: 45,
    height: 45,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#8B2FE8',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  historyNumberText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

