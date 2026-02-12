import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Card as CardType, Suit } from '../gameLogic/teenPatti';

interface CardProps {
  card: CardType;
  isRevealed?: boolean;
  style?: any;
}

const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

const SUIT_COLORS: Record<Suit, string> = {
  hearts: '#EE4266',
  diamonds: '#EE4266',
  clubs: '#212121',
  spades: '#212121',
};

export default function Card({ card, isRevealed = true, style }: CardProps) {
  if (!isRevealed) {
    return (
      <View style={[styles.card, styles.cardBack, style]}>
        <Image
          source={require('../../assets/images/card-back.png')}
          style={styles.cardBackImage}
          resizeMode="cover"
        />
      </View>
    );
  }

  const suitSymbol = SUIT_SYMBOLS[card.suit];
  const suitColor = SUIT_COLORS[card.suit];

  return (
    <View style={[styles.card, style]}>
      <View style={styles.cardContent}>
        <View style={styles.topCorner}>
          <Text style={[styles.rank, { color: suitColor }]}>{card.rank}</Text>
          <Text style={[styles.suit, { color: suitColor }]}>{suitSymbol}</Text>
        </View>
        <View style={styles.center}>
          <Text style={[styles.suitLarge, { color: suitColor }]}>{suitSymbol}</Text>
        </View>
        <View style={styles.bottomCorner}>
          <Text style={[styles.rank, { color: suitColor }]}>{card.rank}</Text>
          <Text style={[styles.suit, { color: suitColor }]}>{suitSymbol}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 90,
    height: 130,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  cardBack: {
    backgroundColor: '#5603A3',
    borderColor: '#7A05E6',
  },
  cardBackImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  cardContent: {
    flex: 1,
    padding: 4,
  },
  topCorner: {
    position: 'absolute',
    top: 4,
    left: 4,
  },
  bottomCorner: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    transform: [{ rotate: '180deg' }],
  },
  rank: {
    fontSize: 18,
    lineHeight: 20,
    fontFamily: 'SUSE',
    fontWeight: 'bold',
  },
  suit: {
    fontSize: 10,
    lineHeight: 14,
    alignSelf: 'center',
    fontFamily: 'SUSE',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suitLarge: {
    fontSize: 40,
    fontFamily: 'SUSE',
  },
});

