import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import CurrencyDisplay from '../components/CurrencyDisplay';
import { gameStateManager } from '../data/gameState';
import { GameState, ShopItem } from '../data/types';

type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary';
import { RootStackParamList } from '../navigations/types';
import { BackIcon } from '../components/icons/BackIcon';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Shop'>;

const RARITY_COLORS: Record<ItemRarity, string> = {
  common: '#FFFFFF',
  rare: '#00FFFF',
  epic: '#FF00FF',
  legendary: '#FFD700',
};

const CATEGORY_NAMES: Record<string, string> = {
  all: 'All',
  coins: 'Coin Packs',
  gems: '💎 Gem Packs',
  theme: 'Themes',
  table: 'Tables',
  chip: 'Chips',
  booster: 'Boosters',
  bundle: 'Bundles',
  free: 'Free Items',
};

export default function ShopScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [gameState, setGameState] = useState<GameState>(gameStateManager.getState());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const unsubscribe = gameStateManager.subscribe(setGameState);
    gameStateManager.initializeShopState();
    return unsubscribe;
  }, []);

  const handlePurchase = (item: ShopItem) => {
    const result = gameStateManager.purchaseShopItem(item.id);
    
    if (result.success) {
      setGameState(gameStateManager.getState());
    } else {
      if (result.message) {
        Alert.alert('Info', result.message);
      }
    }
  };

  const getRarityColor = (rarity?: ItemRarity): string => {
    return rarity ? RARITY_COLORS[rarity] : '#FFFFFF';
  };

  const formatBoosterEffect = (item: ShopItem): string => {
    if (!item.boosterEffect) return '';
    const { type, value, duration } = item.boosterEffect;
    
    switch (type) {
      case 'coin_multiplier':
        return `${value}x coins${duration ? ` (${duration}m)` : ''}`;
      case 'gem_multiplier':
        return `${value}x gems${duration ? ` (${duration}m)` : ''}`;
      case 'xp_boost':
        return `${value}x XP${duration ? ` (${duration}m)` : ''}`;
      case 'roulette_bonus':
      case 'blackjack_bonus':
        return `+${(value * 100).toFixed(0)}% wins${item.uses ? ` (${item.uses} games)` : ''}`;
      case 'free_spins':
        return `${value} free spins`;
      default:
        return '';
    }
  };

  const canClaimFreeItem = (item: ShopItem): boolean => {
    return gameStateManager.canClaimFreeItem(item.id);
  };

  const getFreeItemCooldown = (item: ShopItem): string => {
    const cooldown = gameState.shopState.freeItemCooldowns[item.id];
    if (!cooldown) return '';
    
    const now = new Date();
    const cooldownEnd = new Date(cooldown);
    if (now.getTime() >= cooldownEnd.getTime()) return '';
    
    const hoursLeft = Math.ceil((cooldownEnd.getTime() - now.getTime()) / (1000 * 60 * 60));
    if (hoursLeft < 24) {
      const minutesLeft = Math.ceil((cooldownEnd.getTime() - now.getTime()) / (1000 * 60));
      return `${minutesLeft}m`;
    }
    return `${hoursLeft}h`;
  };

  const categories = ['all', 'coins', 'theme', 'table', 'chip', 'booster', 'bundle', 'free'];
  
  let filteredItems = gameState.shopItems;
  if (selectedCategory === 'all') {
    filteredItems = gameState.shopItems;
  } else if (selectedCategory === 'free') {
    filteredItems = gameState.shopItems.filter(item => item.isFree);
  } else {
    filteredItems = gameState.shopItems.filter(item => item.type === selectedCategory);
  }

  const dailyDeals = filteredItems.filter(item => item.isDailyDeal);
  const regularItems = filteredItems.filter(item => !item.isDailyDeal);
  
  const categoryItems = selectedCategory === 'all' 
    ? regularItems 
    : [...dailyDeals, ...regularItems];

  const renderItemCard = (item: ShopItem) => {
    const canAfford = item.currency === 'coins'
      ? gameState.economy.coins >= item.price
      : gameState.economy.gems >= item.price;
    const isUnlocked = !item.unlockedAtLevel || gameState.economy.level >= item.unlockedAtLevel;
    const isCurrentTheme = item.type === 'theme' && gameState.currentTheme === item.id;
    const isCurrentTable = item.type === 'table' && gameState.currentTable === item.id;
    const isCurrentChips = item.type === 'chip' && gameState.currentChips === item.id;
    const isBoosterActive = item.type === 'booster' && gameStateManager.isBoosterActive(item.id);
    const boosterStatus = item.type === 'booster' ? gameStateManager.getBoosterStatus(item.id) : null;
    const isActive = isCurrentTheme || isCurrentTable || isCurrentChips || isBoosterActive;
    const rarityColor = getRarityColor(item.rarity);
    const isFree = item.isFree || false;
    const canClaim = isFree && canClaimFreeItem(item);
    const cooldownText = isFree ? getFreeItemCooldown(item) : '';

    // Determine button title
    const buttonTitle = 
      item.type === 'booster' && isBoosterActive
        ? 'Active'
        : (item.type === 'theme' || item.type === 'table' || item.type === 'chip') && item.purchased
        ? isActive
          ? 'Active'
          : 'Use'
        : item.purchased && !isFree
        ? isActive
          ? 'Active'
          : 'Use'
        : isFree
        ? canClaim
          ? 'Claim'
          : (item.type === 'theme' || item.type === 'table' || item.type === 'chip')
            ? isActive
              ? 'Active'
              : 'Use'
            : 'Claimed'
        : !isUnlocked
        ? 'Locked'
        : !canAfford
        ? 'Can\'t Afford'
        : item.price === 0
        ? 'Free'
        : 'Buy';

    // Determine button disabled state
    const isDisabled = 
      (item.type === 'booster' && isBoosterActive) || 
      ((item.type === 'theme' || item.type === 'table' || item.type === 'chip') && item.purchased && isActive) ||
      ((item.type !== 'theme' && item.type !== 'table' && item.type !== 'chip' && item.type !== 'booster') && (!item.purchased || (isFree && !item.purchased)) && (!isUnlocked || (!canAfford && !isFree) || (isFree && !canClaim)));

    return (
      <View
        key={item.id}
        style={[
          styles.itemCard,
          item.purchased && !isFree && styles.itemCardPurchased,
          isActive && styles.itemCardActive,
          item.isDailyDeal && styles.itemCardDailyDeal,
          item.rarity && { borderColor: rarityColor },
        ]}
      >
        {/* Header with badges */}
        <View style={styles.itemHeader}>
          <View style={styles.itemTitleContainer}>
            <Text style={[styles.itemName, item.rarity && { color: rarityColor }]}>{item.name}</Text>
          </View>
          <View style={styles.badgeContainer}>
            {item.isDailyDeal ? (
              <View style={styles.dailyDealBadge}>
                <Text style={styles.dailyDealText}>🔥 DAILY DEAL</Text>
              </View>
            ) : null}
            {item.discountPercent ? (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>-{item.discountPercent}%</Text>
              </View>
            ) : null}
            {item.purchased && !isFree ? (
              <Text style={styles.purchasedBadge}>✓</Text>
            ) : null}
            {isActive ? (
              <Text style={styles.activeBadge}>Active</Text>
            ) : null}
          </View>
        </View>

        {/* Rarity Badge */}
        {item.rarity ? (
          <Text style={[styles.rarityBadge, { color: rarityColor }]}>
            {item.rarity.toUpperCase()}
          </Text>
        ) : null}

        {/* Description */}
        <Text style={styles.itemDescription}>{item.description}</Text>

        {/* Bundle Content Preview */}
        {item.type === 'bundle' && item.bundleContent && (
          <View style={styles.bundleContent}>
            {item.bundleContent.coins ? (
              <View style={styles.bundleItem}>
                <Image
                  source={require('../../assets/images/coin.png')}
                  style={styles.bundleIcon}
                  resizeMode="contain"
                />
                <Text style={styles.bundleItemText}>{item.bundleContent.coins.toLocaleString()} coins</Text>
              </View>
            ) : null}
            {item.bundleContent.gems ? (
              <View style={styles.bundleItem}>
                <Image
                  source={require('../../assets/images/gem-icon.png')}
                  style={styles.bundleIcon}
                  resizeMode="contain"
                />
                <Text style={styles.bundleItemText}>{item.bundleContent.gems} gems</Text>
              </View>
            ) : null}
            {item.bundleContent.items && item.bundleContent.items.length > 0 ? (
              <Text style={styles.bundleItemText}>
                + {item.bundleContent.items.length} items
              </Text>
            ) : null}
            {item.bundleContent.boosters && item.bundleContent.boosters.length > 0 ? (
              <Text style={styles.bundleItemText}>
                + {item.bundleContent.boosters.length} boosters
              </Text>
            ) : null}
          </View>
        )}

        {/* Booster Effect */}
        {item.type === 'booster' && item.boosterEffect ? (
          <View style={styles.boosterEffect}>
            <Text style={styles.boosterEffectText}>Effect: {formatBoosterEffect(item)}</Text>
            {boosterStatus && boosterStatus.active ? (
              <View style={styles.activeBoosterStatus}>
                <Text style={styles.activeBoosterText}>⚡ ACTIVE</Text>
                {boosterStatus.timeRemaining ? (
                  <Text style={styles.boosterTimeText}>Time: {boosterStatus.timeRemaining}</Text>
                ) : null}
                {boosterStatus.usesRemaining !== undefined ? (
                  <Text style={styles.boosterUsesText}>Uses: {boosterStatus.usesRemaining}</Text>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Coin/Gem Amount */}
        {(item.type === 'coins' || item.type === 'gems') ? (
          <View style={styles.amountContainer}>
            <Text style={styles.amountText}>
              {item.type === 'coins' 
                ? `${(item.coinAmount || 0).toLocaleString()} coins`
                : `${(item.gemAmount || 0)} gems`}
            </Text>
            {item.bonusAmount ? (
              <Text style={styles.bonusText}>+ {item.bonusAmount.toLocaleString()} bonus!</Text>
            ) : null}
            {item.firstPurchaseBonus && !gameState.shopState.firstPurchaseCompleted ? (
              <Text style={styles.firstPurchaseText}>First purchase: +{item.firstPurchaseBonus} {item.currency === 'coins' ? 'coins' : 'gems'}!</Text>
            ) : null}
          </View>
        ) : null}

        {/* Level Requirement */}
        {item.unlockedAtLevel && !isUnlocked ? (
          <Text style={styles.levelRequirement}>Unlocks at Level {item.unlockedAtLevel}</Text>
        ) : null}

        {/* Free Item Cooldown */}
        {isFree && cooldownText && !canClaim ? (
          <Text style={styles.cooldownText}>Available in {cooldownText}</Text>
        ) : null}

        {/* Footer with Price and Button */}
        <View style={styles.itemFooter}>
          <View style={styles.priceContainer}>
            {(!!item.originalPrice && item.originalPrice > item.price) && (
              <Text style={styles.originalPrice}>
                {item.originalPrice.toLocaleString()}
              </Text>)
            }
            {item.price === 0 ? (
              <Text style={styles.freePrice}>FREE</Text>
            ) : (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {item.currency === 'coins' ? (
                  <Image
                    source={require('../../assets/images/coin.png')}
                    style={styles.priceIcon}
                    resizeMode="contain"
                  />
                ) : (
                  <Image
                    source={require('../../assets/images/gem-icon.png')}
                    style={styles.priceIcon}
                    resizeMode="contain"
                  />
                )}
                <Text style={styles.price}>{item.price.toLocaleString()}</Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            style={[
              styles.actionButton,
              buttonTitle === 'Active' && styles.activeButton,
              (buttonTitle === 'Locked' || buttonTitle === 'Can\'t Afford') && styles.lockedButton,
              isDisabled && styles.buttonDisabled,
            ]}
            onPress={() => handlePurchase(item)}
            disabled={isDisabled}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.actionButtonText,
              buttonTitle === 'Active' && styles.activeButtonText,
              (buttonTitle === 'Locked' || buttonTitle === 'Can\'t Afford') && styles.lockedButtonText,
            ]}>
              {buttonTitle}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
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
            {/* Category Tabs */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoriesScroll}
              contentContainerStyle={styles.categoriesContainer}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryTab,
                    selectedCategory === category && styles.categoryTabActive,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === category && styles.categoryTextActive,
                    ]}
                  >
                    {CATEGORY_NAMES[category] || category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Daily Deals Section - only show in "all" category */}
            {dailyDeals.length > 0 && selectedCategory === 'all' && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Daily Deals</Text>
                {dailyDeals.map(item => renderItemCard(item))}
              </View>
            )}

            {/* Category Items */}
            <View style={styles.section}>
              {selectedCategory !== 'all' && (
                <Text style={styles.sectionTitle}>
                  {CATEGORY_NAMES[selectedCategory] || selectedCategory}
                </Text>
              )}
              {selectedCategory === 'all' && dailyDeals.length > 0 && (
                <Text style={styles.sectionTitle}>All Items</Text>
              )}
              {categoryItems.length === 0 ? (
                <Text style={styles.emptyText}>No items in this category</Text>
              ) : (
                categoryItems.map(item => renderItemCard(item))
              )}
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingBottom: 20,
  },
  categoriesScroll: {
    maxHeight: 60,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(86, 3, 163, 0.4)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#7A05E6',
    marginRight: 8,
  },
  categoryTabActive: {
    backgroundColor: 'rgba(122, 5, 230, 0.6)',
    borderColor: '#FCF300',
    shadowColor: '#FCF300',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 5,
  },
  categoryText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#FCF300',
    fontWeight: '800',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Pacifico',
    fontWeight: 'bold',
    color: '#FCF300',
    marginBottom: 12,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    letterSpacing: 1,
  },
  itemCard: {
    backgroundColor: 'rgba(10, 10, 10, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#9D3AFF',
    borderStyle: 'solid',
  },
  itemCardPurchased: {
    backgroundColor: 'rgba(10, 10, 10, 0.8)',
    borderColor: '#46FF74',
    borderWidth: 3,
    shadowColor: '#46FF74',
  },
  itemCardActive: {
    backgroundColor: 'rgba(10, 10, 10, 0.8)',
    borderColor: '#FCF300',
    borderWidth: 3,
    shadowColor: '#FCF300',
  },
  itemCardDailyDeal: {
    backgroundColor: 'rgba(10, 10, 10, 0.8)',
    borderColor: '#EE4266',
    borderWidth: 3,
    shadowColor: '#EE4266',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    fontSize: 20,
    fontFamily: 'Pacifico',
    fontWeight: 'bold',
    color: '#FCF300',
    textShadowColor: '#FFF',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
  rarityBadge: {
    fontSize: 10,
    fontFamily: 'SUSE',
    fontWeight: '900',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dailyDealBadge: {
    backgroundColor: 'rgba(238, 66, 102, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EE4266',
  },
  dailyDealText: {
    fontSize: 11,
    fontFamily: 'SUSE',
    fontWeight: '900',
    color: '#EE4266',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  discountBadge: {
    backgroundColor: 'rgba(238, 66, 102, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EE4266',
  },
  discountText: {
    fontSize: 13,
    fontFamily: 'SUSE',
    fontWeight: '900',
    color: '#EE4266',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  purchasedBadge: {
    fontSize: 20,
    color: '#46FF74',
    fontWeight: '900',
  },
  activeBadge: {
    fontSize: 11,
    fontFamily: 'SUSE',
    color: '#FCF300',
    backgroundColor: 'rgba(252, 243, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FCF300',
    fontWeight: '900',
    textShadowColor: '#FCF300',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  itemDescription: {
    fontSize: 14,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    marginBottom: 12,
    opacity: 0.9,
    lineHeight: 20,
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  bundleContent: {
    backgroundColor: 'rgba(157, 58, 255, 0.1)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#9D3AFF',
  },
  bundleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bundleIcon: {
    width: 20,
    height: 20,
  },
  bundleItemText: {
    fontSize: 13,
    fontFamily: 'SUSE',
    color: '#FCF300',
    fontWeight: '600',
  },
  boosterEffect: {
    backgroundColor: 'rgba(255, 0, 255, 0.15)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FF00FF',
  },
  boosterEffectText: {
    fontSize: 13,
    fontFamily: 'SUSE',
    color: '#FF00FF',
    fontWeight: '700',
  },
  activeBoosterStatus: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(252, 243, 0, 0.3)',
    gap: 4,
  },
  activeBoosterText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FCF300',
    fontWeight: '800',
  },
  boosterTimeText: {
    fontSize: 11,
    fontFamily: 'SUSE',
    color: '#46FF74',
    fontWeight: '600',
  },
  boosterUsesText: {
    fontSize: 11,
    fontFamily: 'SUSE',
    color: '#00FFFF',
    fontWeight: '600',
  },
  amountContainer: {
    marginBottom: 12,
  },
  amountText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    fontWeight: '800',
    color: '#FCF300',
  },
  bonusText: {
    fontSize: 13,
    fontFamily: 'SUSE',
    color: '#46FF74',
    fontWeight: '700',
    marginTop: 4,
  },
  firstPurchaseText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FFD700',
    fontWeight: '700',
    marginTop: 4,
    fontStyle: 'italic',
  },
  levelRequirement: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#EE4266',
    marginBottom: 8,
    fontWeight: '600',
  },
  cooldownText: {
    fontSize: 12,
    fontFamily: 'SUSE',
    color: '#FFA500',
    marginBottom: 8,
    fontWeight: '600',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  originalPrice: {
    fontSize: 14,
    fontFamily: 'SUSE',
    color: '#999999',
    textDecorationLine: 'line-through',
    marginRight: 4,
  },
  freePrice: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: '900',
    color: '#46FF74',
  },
  priceIcon: {
    width: 20,
    height: 20,
  },
  price: {
    fontSize: 18,
    fontFamily: 'SUSE',
    fontWeight: '900',
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  actionButton: {
    minWidth: 110,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#9D3AFF',
    backgroundColor: 'rgba(157, 58, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
  },
  activeButton: {
    borderColor: '#FCF300',
    backgroundColor: 'rgba(252, 243, 0, 0.15)',
    shadowColor: '#FCF300',
  },
  lockedButton: {
    borderColor: '#666666',
    backgroundColor: 'rgba(100, 100, 100, 0.15)',
    opacity: 0.5,
    shadowColor: '#666666',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  actionButtonText: {
    fontSize: 15,
    fontFamily: 'SUSE',
    fontWeight: '900',
    color: '#9D3AFF',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
    letterSpacing: 0.5,
  },
  activeButtonText: {
    color: '#FCF300',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },
  lockedButtonText: {
    color: '#999999',
    textShadowColor: 'transparent',
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 40,
    fontStyle: 'italic',
  },
});
