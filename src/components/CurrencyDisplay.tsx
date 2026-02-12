import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

type CurrencyDisplayProps = {
  coins: number;
  gems?: number;
};

export default function CurrencyDisplay({ coins, gems }: CurrencyDisplayProps) {
  return (
    <View style={styles.container}>
      <View style={styles.currencyItem}>
        <Image
          source={require('../../assets/images/coin.png')}
          style={styles.coinIcon}
          resizeMode="contain"
        />
        <Text style={styles.currencyText}>{coins.toLocaleString()}</Text>
      </View>
      {gems !== undefined && gems > 0 && (
        <View style={[styles.currencyItem, styles.gemItem]}>
          <Image
            source={require('../../assets/images/gem-icon.png')}
            style={styles.gemIcon}
            resizeMode="contain"
          />
          <Text style={styles.currencyText}>{gems.toLocaleString()}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(86, 3, 163, 1)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: '#8B2FE8',
    shadowColor: '#EE4266',
    shadowOffset: { width: -2, height: -2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  gemItem: {
    backgroundColor: 'rgba(86, 3, 163, 1)',
    borderColor: '#8B2FE8',
  },
  currencyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 6,
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
    letterSpacing: 0.5,
  },
  coinIcon: {
    width: 20,
    height: 20,
  },
  gemIcon: {
    width: 20,
    height: 20,
  },
});

