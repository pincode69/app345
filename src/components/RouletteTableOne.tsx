import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image, ImageSourcePropType } from 'react-native';
import { RouletteNumber, RouletteBet, BetType } from '../data/types';
import { getNumberColor } from '../gameLogic/roulette';
import { gameStateManager } from '../data/gameState';

const CHIP_VALUES = [10, 50, 100, 250, 500, 1000];

const CHIP_IMAGES_CLASSIC: Record<number, ImageSourcePropType> = {
  10: require('@assets/images/roulette/classic-chips/coin-10.png'),
  50: require('@assets/images/roulette/classic-chips/coin-50.png'),
  100: require('@assets/images/roulette/classic-chips/coin-100.png'),
  250: require('@assets/images/roulette/classic-chips/coin-250.png'),
  500: require('@assets/images/roulette/classic-chips/coin-500.png'),
  1000: require('@assets/images/roulette/classic-chips/coin-1000.png'),
};

const CHIP_IMAGES_FUNNY_BLUE: Record<number, ImageSourcePropType> = {
  10: require('@assets/images/roulette/funny-blue-chips/coin-10.png'),
  50: require('@assets/images/roulette/funny-blue-chips/coin-50.png'),
  100: require('@assets/images/roulette/funny-blue-chips/coin-100.png'),
  250: require('@assets/images/roulette/funny-blue-chips/coin-250.png'),
  500: require('@assets/images/roulette/funny-blue-chips/coin-500.png'),
  1000: require('@assets/images/roulette/funny-blue-chips/coin-1000.png'),
};

const CHIP_IMAGES_FUNNY_PINK: Record<number, ImageSourcePropType> = {
  10: require('@assets/images/roulette/funny-pink-chips/coin-10.png'),
  50: require('@assets/images/roulette/funny-pink-chips/coin-50.png'),
  100: require('@assets/images/roulette/funny-pink-chips/coin-100.png'),
  250: require('@assets/images/roulette/funny-pink-chips/coin-250.png'),
  500: require('@assets/images/roulette/funny-pink-chips/coin-500.png'),
  1000: require('@assets/images/roulette/funny-pink-chips/coin-1000.png'),
};

const CHIP_IMAGES_GOLD: Record<number, ImageSourcePropType> = {
  10: require('@assets/images/roulette/classic-chips/coin-10.png'),
  50: require('@assets/images/roulette/classic-chips/coin-50.png'),
  100: require('@assets/images/roulette/classic-chips/coin-100.png'),
  250: require('@assets/images/roulette/classic-chips/coin-250.png'),
  500: require('@assets/images/roulette/classic-chips/coin-500.png'),
  1000: require('@assets/images/roulette/classic-chips/coin-1000.png'),
};

const getChipImages = (chipSet: string): Record<number, ImageSourcePropType> => {
  if (chipSet === 'chips_funny_blue') {
    return CHIP_IMAGES_FUNNY_BLUE;
  }
  if (chipSet === 'chips_funny_pink') {
    return CHIP_IMAGES_FUNNY_PINK;
  }
  if (chipSet === 'chips_gold') {
    return CHIP_IMAGES_GOLD;
  }
  return CHIP_IMAGES_CLASSIC;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TABLE_SCALE = 0.85;
const TABLE_WIDTH = SCREEN_WIDTH * TABLE_SCALE;
const TABLE_PADDING = 8;
const NUMBER_SIZE = (TABLE_WIDTH - TABLE_PADDING * 2 - 24) / 3;
const NUMBER_HEIGHT = 28;

const NUMBER_GRID: RouletteNumber[][] = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
  [10, 11, 12],
  [13, 14, 15],
  [16, 17, 18],
  [19, 20, 21],
  [22, 23, 24],
  [25, 26, 27],
  [28, 29, 30],
  [31, 32, 33],
  [34, 35, 36],
];

interface RouletteTableProps {
  bets: RouletteBet[];
  selectedChip: number;
  isSpinning: boolean;
  onBet: (type: BetType, number?: RouletteNumber) => void;
}

export default function RouletteTableOne({ bets, selectedChip, isSpinning, onBet }: RouletteTableProps) {
  const [currentChips, setCurrentChips] = useState<string>(gameStateManager.getCurrentChips());

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(() => {
      setCurrentChips(gameStateManager.getCurrentChips());
    });
    return unsubscribe;
  }, []);

  const CHIP_IMAGES = getChipImages(currentChips);

  const getChipForAmount = (amount: number): { value: number; image: ImageSourcePropType; count?: number } | null => {
    // Find the largest chip that is <= amount
    for (let i = CHIP_VALUES.length - 1; i >= 0; i--) {
      const chipValue = CHIP_VALUES[i];
      if (amount >= chipValue) {
        const count = Math.floor(amount / chipValue);
        return { value: chipValue, image: CHIP_IMAGES[chipValue], count: count > 1 ? count : undefined };
      }
    }
    // If amount is less than smallest chip, use smallest chip
    if (amount > 0) {
      return { value: CHIP_VALUES[0], image: CHIP_IMAGES[CHIP_VALUES[0]] };
    }
    return null;
  };

  const getBetAmount = (type: BetType, number?: RouletteNumber): number => {
    return bets
      .filter(b => b.type === type && b.number === number)
      .reduce((sum, b) => sum + b.amount, 0);
  };

  const renderNumber = (num: RouletteNumber) => {
    const color = getNumberColor(num);
    const betAmount = getBetAmount('number', num);
    const isRed = color === 'red';
    const isBlack = color === 'black';
    const isGreen = color === 'green';

    return (
      <TouchableOpacity
        key={num}
        style={[
          styles.numberCell,
          {
            backgroundColor: isRed ? '#C8102E' : isBlack ? '#000000' : '#00843D',
            width: NUMBER_SIZE,
            height: NUMBER_HEIGHT,
          },
        ]}
        onPress={() => !isSpinning && onBet('number', num)}
        disabled={isSpinning}
        activeOpacity={0.7}
      >
        <Text style={[styles.numberText, { color: isGreen ? '#FFFFFF' : '#FFFFFF' }]}>
          {num}
        </Text>
        {betAmount > 0 && (() => {
          const chip = getChipForAmount(betAmount);
          return chip ? (
            <View style={styles.chipIndicator}>
              <Image source={chip.image} style={styles.chipImage} resizeMode="contain" />
              {chip.count && chip.count > 1 && (
                <Text style={styles.chipCountText}>{chip.count}</Text>
              )}
            </View>
          ) : (
          <View style={styles.chipIndicator}>
            <Text style={styles.chipText}>{betAmount}</Text>
          </View>
          );
        })()}
      </TouchableOpacity>
    );
  };

  const renderColumnBet = (column: 1 | 2 | 3) => {
    const betAmount = getBetAmount(`column${column}` as BetType);
    return (
      <TouchableOpacity
        style={[styles.columnBet, { width: NUMBER_SIZE, height: 28 }]}
        onPress={() => !isSpinning && onBet(`column${column}` as BetType)}
        disabled={isSpinning}
        activeOpacity={0.7}
      >
        <Text style={styles.columnBetText}>2 TO 1</Text>
        {betAmount > 0 && (() => {
          const chip = getChipForAmount(betAmount);
          return chip ? (
            <View style={styles.chipIndicator}>
              <Image source={chip.image} style={styles.chipImage} resizeMode="contain" />
              {chip.count && chip.count > 1 && (
                <Text style={styles.chipCountText}>{chip.count}</Text>
              )}
            </View>
          ) : (
          <View style={styles.chipIndicator}>
            <Text style={styles.chipText}>{betAmount}</Text>
          </View>
          );
        })()}
      </TouchableOpacity>
    );
  };

  const renderDozenBet = (dozen: 1 | 2 | 3) => {
    const betAmount = getBetAmount(`dozen${dozen}` as BetType);
    const labels = ['1ST 12', '2ND 12', '3RD 12'];
    return (
      <TouchableOpacity
        style={[styles.dozenBet, { flex: 1 }]}
        onPress={() => !isSpinning && onBet(`dozen${dozen}` as BetType)}
        disabled={isSpinning}
        activeOpacity={0.7}
      >
        <Text style={styles.dozenBetText}>{labels[dozen - 1]}</Text>
        {betAmount > 0 && (() => {
          const chip = getChipForAmount(betAmount);
          return chip ? (
            <View style={styles.chipIndicator}>
              <Image source={chip.image} style={styles.chipImage} resizeMode="contain" />
              {chip.count && chip.count > 1 && (
                <Text style={styles.chipCountText}>{chip.count}</Text>
              )}
            </View>
          ) : (
          <View style={styles.chipIndicator}>
            <Text style={styles.chipText}>{betAmount}</Text>
          </View>
          );
        })()}
      </TouchableOpacity>
    );
  };

  const renderOutsideBet = (type: BetType, label: string, isDiamond: boolean = false, color?: string) => {
    const betAmount = getBetAmount(type);
    return (
      <TouchableOpacity
        style={[
          styles.outsideBet,
          isDiamond && styles.diamondBet,
          { backgroundColor: color || 'rgba(255, 255, 255, 0.1)' },
          { flex: 1 },
        ]}
        onPress={() => !isSpinning && onBet(type)}
        disabled={isSpinning}
        activeOpacity={0.7}
      >
        {isDiamond ? (
          <View style={[styles.diamondShape, { backgroundColor: color }]} />
        ) : (
          <Text style={styles.outsideBetText}>{label}</Text>
        )}
        {betAmount > 0 && (() => {
          const chip = getChipForAmount(betAmount);
          return chip ? (
            <View style={styles.chipIndicator}>
              <Image source={chip.image} style={styles.chipImage} resizeMode="contain" />
              {chip.count && chip.count > 1 && (
                <Text style={styles.chipCountText}>{chip.count}</Text>
              )}
            </View>
          ) : (
          <View style={styles.chipIndicator}>
            <Text style={styles.chipText}>{betAmount}</Text>
          </View>
          );
        })()}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Zero bet */}
      <View style={styles.zeroRow}>
        <TouchableOpacity
          style={[styles.zeroCell]}
          onPress={() => !isSpinning && onBet('number', 0)}
          disabled={isSpinning}
          activeOpacity={0.7}
        >
          <Text style={[styles.numberText, { color: '#FFFFFF' }]}>0</Text>
          {(() => {
            const betAmount = getBetAmount('number', 0);
            if (betAmount <= 0) return null;
            const chip = getChipForAmount(betAmount);
            return chip ? (
              <View style={styles.chipIndicator}>
                <Image source={chip.image} style={styles.chipImage} resizeMode="contain" />
                {chip.count && chip.count > 1 && (
                  <Text style={styles.chipCountText}>{chip.count}</Text>
                )}
              </View>
            ) : (
            <View style={styles.chipIndicator}>
                <Text style={styles.chipText}>{betAmount}</Text>
            </View>
            );
          })()}
        </TouchableOpacity>
      </View>

      <View style={styles.coverVerticalColumns}>
        {/* Number grid */}
        <View style={styles.numberGrid}>
          {NUMBER_GRID.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.numberRow}>
              {row.map(num => renderNumber(num))}
            </View>
          ))}
        </View>

        {/* Dozens bets */}
        <View style={styles.dozensRow}>
          {renderDozenBet(1)}
          {renderDozenBet(2)}
          {renderDozenBet(3)}
        </View>
      </View>

      {/* Column bets */}
      <View style={styles.columnBetsRow}>
        {renderColumnBet(1)}
        {renderColumnBet(2)}
        {renderColumnBet(3)}
      </View>

      {/* Outside bets */}
      <View style={styles.outsideBetsRow}>
        <View style={{ width: NUMBER_SIZE, gap: 4 }}>
          {renderOutsideBet('low', '1 TO 18')}
          {renderOutsideBet('even', 'EVEN')}
        </View>
        <View style={{ width: NUMBER_SIZE, gap: 4 }}>
          {renderOutsideBet('red', '', true, '#C8102E')}
          {renderOutsideBet('black', '', true, '#000000')}
        </View>
        <View style={{ width: NUMBER_SIZE, gap: 4 }}>
          {renderOutsideBet('odd', 'ODD')}
          {renderOutsideBet('high', '19 TO 36')}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0d5d2f',
    borderRadius: 8,
    padding: TABLE_PADDING,
    borderWidth: 2,
    borderColor: '#1a7a3e',
    alignSelf: 'center',
  },
  zeroRow: {
    flexDirection: 'row',
    marginBottom: 4,
    gap: 4,
    backgroundColor: 'pink'
  },
  zeroCell: {
    paddingVertical: 4,
    backgroundColor: '#00843D',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    position: 'relative',
    flex: 1
  },
  numberGrid: {
    gap: 4,
    marginBottom: 4,
  },
  numberRow: {
    flexDirection: 'row',
    gap: 4,
  },
  numberCell: {
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    position: 'relative',
  },
  numberText: {
    fontSize: 14,
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  columnBetsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 4,
  },
  columnBet: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    position: 'relative',
  },
  columnBetText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  coverVerticalColumns: {
    flexDirection: 'row',
    gap: 4,
  },
  dozensRow: {
    gap: 4,
    marginBottom: 4,
  },
  dozenBet: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 4,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    position: 'relative',
    minHeight: 32,
  },
  dozenBetText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    transform: [{ rotate: '-90deg' }],
  },
  outsideBetsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  outsideBet: {
    borderRadius: 4,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    position: 'relative',
    minHeight: 34,
  },
  diamondBet: {
    padding: 4,
  },
  diamondShape: {
    width: 24,
    height: 24,
    transform: [{ rotate: '45deg' }],
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  outsideBetText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  chipIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: 'transparent',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  chipImage: {
    width: 18,
    height: 18,
  },
  chipText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFFF00',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  chipCountText: {
    position: 'absolute',
    top: -4,
    right: -4,
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
    backgroundColor: '#FF0000',
    borderRadius: 8,
    minWidth: 12,
    height: 12,
    textAlign: 'center',
    lineHeight: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
});

