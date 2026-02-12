import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import CurrencyDisplay from '../components/CurrencyDisplay';
import Card from '../components/Card';
import { gameStateManager } from '../data/gameState';
import { GameState } from '../data/types';
import { RootStackParamList } from '../navigations/types';
import { BackIcon } from '../components/icons/BackIcon';
import {
  Card as CardType,
  createDeck,
  dealCards,
  evaluateHand,
  compareHands,
  HandResult,
} from '../gameLogic/teenPatti';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TeenPatti'>;

const BET_AMOUNTS = [100, 250, 500, 1000, 2500];

type GamePhase = 'betting' | 'dealing' | 'playing' | 'comparing' | 'finished';

export default function TeenPattiScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [gameState, setGameState] = useState<GameState>(gameStateManager.getState());
  const [bet, setBet] = useState<number>(BET_AMOUNTS[0]);
  const [playerCards, setPlayerCards] = useState<CardType[]>([]);
  const [dealerCards, setDealerCards] = useState<CardType[]>([]);
  const [playerHandResult, setPlayerHandResult] = useState<HandResult | null>(null);
  const [dealerHandResult, setDealerHandResult] = useState<HandResult | null>(null);
  const [gamePhase, setGamePhase] = useState<GamePhase>('betting');
  const [isPlayerBlind, setIsPlayerBlind] = useState(false);
  const [playerSeenCards, setPlayerSeenCards] = useState(false);
  const [dealerSeenCards, setDealerSeenCards] = useState(false);
  const [winAmount, setWinAmount] = useState<number>(0);
  const [gameResult, setGameResult] = useState<'win' | 'lose' | 'tie' | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dealerFadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(setGameState);
    return unsubscribe;
  }, []);

  const startGame = () => {
    if (gameState.economy.coins < bet) return;

    setGamePhase('dealing');
    setPlayerCards([]);
    setDealerCards([]);
    setPlayerHandResult(null);
    setDealerHandResult(null);
    setPlayerSeenCards(false);
    setDealerSeenCards(false);
    setGameResult(null);
    setWinAmount(0);
    setIsPlayerBlind(false);

    // Spend bet (ante)
    if (!gameStateManager.spendCoins(bet)) {
      setGamePhase('betting');
      return;
    }

    // Create and shuffle deck
    const deck = createDeck();
    
    // Deal player cards
    let remainingDeck = deck;
    const { cards: playerCardsDealt, remainingDeck: deckAfterPlayer } = dealCards(remainingDeck, 3);
    setPlayerCards(playerCardsDealt);
    remainingDeck = deckAfterPlayer;

    // Deal dealer cards
    const { cards: dealerCardsDealt } = dealCards(remainingDeck, 3);
    setDealerCards(dealerCardsDealt);

    // Animate card dealing
    fadeAnim.setValue(0);
    dealerFadeAnim.setValue(0);
    
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(dealerFadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setGamePhase('playing');
    });
  };

  const seeCards = () => {
    if (gamePhase !== 'playing') return;
    setPlayerSeenCards(true);
    setIsPlayerBlind(false);
  };

  const playBlind = () => {
    if (gamePhase !== 'playing') return;
    setIsPlayerBlind(true);
  };

  const fold = () => {
    if (gamePhase !== 'playing') return;
    setGamePhase('finished');
    setGameResult('lose');
    setWinAmount(0);
  };

  const play = () => {
    if (gamePhase !== 'playing') return;
    if (!playerSeenCards && !isPlayerBlind) return;

    setGamePhase('comparing');
    
    // Reveal dealer cards
    setDealerSeenCards(true);

    // Evaluate both hands
    const playerResult = evaluateHand(playerCards);
    const dealerResult = evaluateHand(dealerCards);
    
    setPlayerHandResult(playerResult);
    setDealerHandResult(dealerResult);

    // Compare hands
    const comparison = compareHands(playerResult, dealerResult);
    
    if (comparison > 0) {
      // Player wins
      const multiplier = isPlayerBlind ? 2 : 1; // Blind players get 2x payout
      const win = bet * multiplier;
      setWinAmount(win);
      setGameResult('win');
      gameStateManager.addCoins(win);
      gameStateManager.addXP(20);
      gameStateManager.recordTeenPattiGame(bet, 'win', win);
    } else if (comparison < 0) {
      // Dealer wins
      setWinAmount(0);
      setGameResult('lose');
      gameStateManager.recordTeenPattiGame(bet, 'lose', 0);
    } else {
      // Tie
      setWinAmount(bet); // Return bet
      setGameResult('tie');
      gameStateManager.addCoins(bet);
      gameStateManager.recordTeenPattiGame(bet, 'tie', bet);
    }

    setGamePhase('finished');
  };

  const newGame = () => {
    setGamePhase('betting');
    setPlayerCards([]);
    setDealerCards([]);
    setPlayerHandResult(null);
    setDealerHandResult(null);
    setPlayerSeenCards(false);
    setDealerSeenCards(false);
    setGameResult(null);
    setWinAmount(0);
    setIsPlayerBlind(false);
    fadeAnim.setValue(0);
    dealerFadeAnim.setValue(0);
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
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <BackIcon />
            </TouchableOpacity>
            <CurrencyDisplay coins={gameState.economy.coins} gems={gameState.economy.gems} />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.gameContainer}>
              <Text style={styles.title}>Teen Patti</Text>
              <Text style={styles.subtitle}>Indian Card Game</Text>

              {/* Bet Selection */}
              {gamePhase === 'betting' && (
                <View style={styles.betContainer}>
                  <Text style={styles.betLabel}>Select Bet (Ante):</Text>
                  <View style={styles.betButtons}>
                    {BET_AMOUNTS.map((amount) => (
                      <TouchableOpacity
                        key={amount}
                        style={[
                          styles.betButton,
                          bet === amount && styles.betButtonActive,
                        ]}
                        onPress={() => setBet(amount)}
                        disabled={gameState.economy.coins < amount}
                      >
                        <Text
                          style={[
                            styles.betButtonText,
                            bet === amount && styles.betButtonTextActive,
                            gameState.economy.coins < amount && styles.betButtonTextDisabled,
                          ]}
                        >
                          {amount}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.dealButton,
                      gameState.economy.coins < bet && styles.buttonDisabled,
                    ]}
                    onPress={startGame}
                    disabled={gameState.economy.coins < bet}
                  >
                    <Text style={styles.dealButtonText}>Start Game</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Dealer Section */}
              {(gamePhase === 'playing' || gamePhase === 'comparing' || gamePhase === 'finished') && (
                <View style={styles.dealerSection}>
                  <Text style={styles.sectionLabel}>Dealer</Text>
                  <View style={styles.cardsRow}>
                    {dealerCards.map((card, index) => (
                      <Animated.View
                        key={index}
                        style={[
                          styles.cardWrapper,
                          { opacity: dealerFadeAnim },
                        ]}
                      >
                        <Card card={card} isRevealed={dealerSeenCards} />
                      </Animated.View>
                    ))}
                  </View>
                  {dealerHandResult && (
                    <Text style={styles.handDescription}>{dealerHandResult.description}</Text>
                  )}
                </View>
              )}

              {/* Player Section */}
              {(gamePhase === 'playing' || gamePhase === 'comparing' || gamePhase === 'finished') && (
                <View style={styles.playerSection}>
                  <Text style={styles.sectionLabel}>
                    You {isPlayerBlind ? '(Blind)' : playerSeenCards ? '(Seen)' : ''}
                  </Text>
                  <View style={styles.cardsRow}>
                    {playerCards.map((card, index) => (
                      <Animated.View
                        key={index}
                        style={[
                          styles.cardWrapper,
                          { opacity: fadeAnim },
                        ]}
                      >
                        <Card card={card} isRevealed={playerSeenCards || gamePhase === 'finished'} />
                      </Animated.View>
                    ))}
                  </View>
                  {playerHandResult && (
                    <Text style={styles.handDescription}>{playerHandResult.description}</Text>
                  )}
                </View>
              )}

              {/* Game Result */}
              {gamePhase === 'finished' && gameResult && (
                <View style={styles.resultContainer}>
                  {gameResult === 'win' && (
                    <>
                      <Text style={styles.resultTitle}>You Win!</Text>
                      <Text style={styles.winText}>+{winAmount} coins</Text>
                    </>
                  )}
                  {gameResult === 'lose' && (
                    <>
                      <Text style={styles.resultTitle}>You Lose</Text>
                      <Text style={styles.loseText}>-{bet} coins</Text>
                    </>
                  )}
                  {gameResult === 'tie' && (
                    <>
                      <Text style={styles.resultTitle}>Tie!</Text>
                      <Text style={styles.tieText}>Bet returned</Text>
                    </>
                  )}
                </View>
              )}

              {/* Action Buttons */}
              {gamePhase === 'playing' && (
                <View style={styles.actionsContainer}>
                  {!playerSeenCards && !isPlayerBlind && (
                    <>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={seeCards}
                      >
                        <Text style={styles.actionButtonText}>See Cards</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.blindButton]}
                        onPress={playBlind}
                      >
                        <Text style={styles.actionButtonText}>Play Blind (2x)</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {(playerSeenCards || isPlayerBlind) && (
                    <>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.playButton]}
                        onPress={play}
                      >
                        <Text style={styles.actionButtonText}>Play</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.foldButton]}
                        onPress={fold}
                      >
                        <Text style={styles.actionButtonText}>Fold</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              )}

              {gamePhase === 'finished' && (
                <TouchableOpacity style={styles.dealButton} onPress={newGame}>
                  <Text style={styles.dealButtonText}>New Game</Text>
                </TouchableOpacity>
              )}

              {/* Rules Info */}
              <View style={styles.rulesContainer}>
                <Text style={styles.rulesTitle}>Rules:</Text>
                <Text style={styles.rulesText}>• Play Blind (2x payout) or See Cards</Text>
                <Text style={styles.rulesText}>• Compare hands with dealer</Text>
                <Text style={styles.rulesText}>• Higher hand wins</Text>
                <Text style={styles.rulesText}>• Rankings: Trail → Pure Sequence → Sequence → Color → Pair → High Card</Text>
              </View>
            </View>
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
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexGrow: 1,
    paddingVertical: 20,
  },
  gameContainer: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 42,
    fontFamily: 'Pacifico',
    color: '#9D3AFF',
    marginBottom: 8,
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    marginBottom: 24,
    opacity: 0.8,
  },
  betContainer: {
    width: '100%',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  betLabel: {
    fontSize: 16,
    fontFamily: 'SUSE',
    color: '#FCF300',
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  betButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  betButton: {
    backgroundColor: 'rgba(86, 3, 163, 0.4)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#7A05E6',
    minWidth: 80,
  },
  betButtonActive: {
    backgroundColor: 'rgba(122, 5, 230, 0.6)',
    borderColor: '#FCF300',
    shadowColor: '#FCF300',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 5,
  },
  betButtonText: {
    fontSize: 14,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  betButtonTextActive: {
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  betButtonTextDisabled: {
    opacity: 0.4,
  },
  dealerSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#7A05E6',
  },
  playerSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(86, 3, 163, 0.2)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#7A05E6',
  },
  sectionLabel: {
    fontSize: 18,
    fontFamily: 'Pacifico',
    color: '#FCF300',
    marginBottom: 12,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  cardWrapper: {
    marginHorizontal: 4,
  },
  handDescription: {
    fontSize: 16,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    marginTop: 12,
    opacity: 0.9,
  },
  resultContainer: {
    backgroundColor: 'rgba(86, 3, 163, 0.4)',
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
    borderWidth: 2,
    borderColor: '#7A05E6',
    alignItems: 'center',
    minWidth: 280,
  },
  resultTitle: {
    fontSize: 24,
    fontFamily: 'Pacifico',
    color: '#FCF300',
    marginBottom: 8,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  winText: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#46FF74',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  loseText: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#EE4266',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  tieText: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FCF300',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  actionsContainer: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  actionButton: {
    backgroundColor: 'rgba(122, 5, 230, 0.6)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderColor: '#7A05E6',
    minWidth: 120,
    alignItems: 'center',
  },
  blindButton: {
    borderColor: '#FCF300',
    backgroundColor: 'rgba(252, 243, 0, 0.2)',
  },
  playButton: {
    borderColor: '#46FF74',
    backgroundColor: 'rgba(70, 255, 116, 0.2)',
  },
  foldButton: {
    borderColor: '#EE4266',
    backgroundColor: 'rgba(238, 66, 102, 0.2)',
  },
  actionButtonText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  dealButton: {
    backgroundColor: 'rgba(122, 5, 230, 0.6)',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderWidth: 2,
    borderColor: '#FCF300',
    alignItems: 'center',
    shadowColor: '#FCF300',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 24,
  },
  buttonDisabled: {
    opacity: 0.5,
    borderColor: '#7A05E6',
  },
  dealButtonText: {
    fontSize: 18,
    fontFamily: 'Pacifico',
    fontWeight: 'bold',
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  rulesContainer: {
    backgroundColor: 'rgba(86, 3, 163, 0.3)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#7A05E6',
    width: '100%',
    maxWidth: 320,
  },
  rulesTitle: {
    fontSize: 16,
    fontFamily: 'Pacifico',
    color: '#FCF300',
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  rulesText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    marginBottom: 4,
    opacity: 0.9,
  },
});
