import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ImageSourcePropType } from 'react-native';
import { gameStateManager } from '../data/gameState';

interface ChipProps {
  value: number;
  color: string;
  selected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium' | 'large';
}

const CHIP_IMAGES_CLASSIC: Record<number, ImageSourcePropType> = {
  10: require('@assets/images/roulette/classic-chips/coin-10.png'),
  50: require('@assets/images/roulette/classic-chips/coin-50.png'),
  100: require('@assets/images/roulette/classic-chips/coin-100.png'),
  250: require('@assets/images/roulette/classic-chips/coin-250.png'),
  500: require('@assets/images/roulette/classic-chips/coin-500.png'),
  1000: require('@assets/images/roulette/classic-chips/coin-1000.png'),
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
  if (chipSet === 'chips_gold') {
    return CHIP_IMAGES_GOLD;
  }
  return CHIP_IMAGES_CLASSIC;
};

export default function Chip({ value, color, selected = false, onPress, size = 'medium' }: ChipProps) {
  const [currentChips, setCurrentChips] = useState<string>(gameStateManager.getCurrentChips());

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(() => {
      setCurrentChips(gameStateManager.getCurrentChips());
    });
    return unsubscribe;
  }, []);

  const CHIP_IMAGES = getChipImages(currentChips);
  const sizeStyles = {
    small: { width: 50, height: 50, fontSize: 12 },
    medium: { width: 60, height: 60, fontSize: 14 },
    large: { width: 70, height: 70, fontSize: 16 },
  };

  const chipStyle = sizeStyles[size];
  const chipImage = CHIP_IMAGES[value];

  const Component = onPress ? TouchableOpacity : View;

  const imageSizeReduction = selected ? 12 : 4;
  const additionalSizeReduction = 4;
  const imageWidth = chipStyle.width - imageSizeReduction - additionalSizeReduction;
  const imageHeight = chipStyle.height - imageSizeReduction - additionalSizeReduction;

  return (
    <Component
      style={[
        styles.chip,
        {
          width: chipStyle.width,
          height: chipStyle.height,
          borderColor: selected ? '#EE4266' : '#ffffff',
          borderWidth: selected ? 3 : 0,
          shadowColor: selected ? '#FFFF00' : color,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {chipImage ? (
        <Image
          source={chipImage}
          style={[
            styles.chipImage,
            {
              width: imageWidth,
              height: imageHeight,
            },
          ]}
          resizeMode="contain"
        />
      ) : (
        <View
          style={[
            styles.fallbackChip,
            {
              width: imageWidth,
              height: imageHeight,
              backgroundColor: color,
            },
          ]}
        >
          <Text style={[styles.value, { fontSize: chipStyle.fontSize }]}>
            {value >= 1000 ? `${value / 1000}K` : value}
          </Text>
        </View>
      )}
    </Component>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  chipImage: {
    borderRadius: 30,
  },
  fallbackChip: {
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

