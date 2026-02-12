import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState, DailyReward, ShopItem, GameTheme, BallSkin, Upgrade, GameStats, DifficultyLevel, BoosterEffect } from './types';

// Formula: price = basePrice × (priceMultiplier ^ currentLevel)
function calculateUpgradePrice(level: number, basePrice: number, multiplier: number): number {
  return Math.floor(basePrice * Math.pow(multiplier, level));
}

export const upgradeEffectUtils = {
  applyMultiplierEffect(baseValue: number, multiplier: number): number {
    return baseValue * multiplier;
  },
  applyBonusEffect(baseValue: number, bonus: number): number {
    return baseValue * (1 + bonus);
  },
  applyDiscountEffect(baseCost: number, discount: number): number {
    return baseCost * (1 - discount);
  },
};

const STORAGE_KEY = '@FortunaFruits:gameState';

// Default initial state
const defaultState: GameState = {
  economy: {
    coins: 10000, // Starter coins
    gems: 50, // Starter gems
    xp: 0,
    level: 0,
  },
  achievements: [
    {
      id: 'first_win',
      name: 'First Win',
      description: 'Win your first game',
      unlocked: false,
      progress: 0,
      target: 1,
    },
    {
      id: 'ten_spins',
      name: 'Lucky Player',
      description: 'Complete 10 roulette spins',
      unlocked: false,
      progress: 0,
      target: 10,
    },
    {
      id: 'weekly_streak',
      name: 'Dedicated',
      description: 'Maintain a 7-day streak',
      unlocked: false,
      progress: 0,
      target: 7,
    },
  ],
  rouletteHistory: [],
  currentRouletteBets: [],
  wheelSpins: [],
  dailyReward: {
    currentStreak: 0,
    rewards: [
      { day: 1, coins: 500, collected: false },
      { day: 2, coins: 750, collected: false },
      { day: 3, coins: 1000, collected: false },
      { day: 4, coins: 1250, collected: false },
      { day: 5, coins: 1500, gems: 5, collected: false },
      { day: 6, coins: 2000, collected: false },
      { day: 7, coins: 3000, gems: 10, collected: false },
    ],
  },
  shopItems: [
    {
      id: 'coins_pack_small',
      name: 'Small Coin Pack',
      description: '5,000 coins',
      type: 'coins',
      price: 5,
      currency: 'gems',
      coinAmount: 5000,
      bonusAmount: 0,
      rarity: 'common',
      purchased: false,
      firstPurchaseBonus: 1000, // +1,000 bonus on first purchase
    },
    {
      id: 'coins_pack_medium',
      name: 'Medium Coin Pack',
      description: '15,000 coins',
      type: 'coins',
      price: 12,
      currency: 'gems',
      coinAmount: 15000,
      bonusAmount: 2000, // Buy 15k, get 2k bonus
      rarity: 'common',
      purchased: false,
      firstPurchaseBonus: 3000,
    },
    {
      id: 'coins_pack_large',
      name: 'Large Coin Pack',
      description: '50,000 coins',
      type: 'coins',
      price: 35,
      currency: 'gems',
      coinAmount: 50000,
      bonusAmount: 10000, // Buy 50k, get 10k bonus
      rarity: 'rare',
      purchased: false,
      firstPurchaseBonus: 15000,
    },
    {
      id: 'coins_pack_mega',
      name: 'Mega Coin Pack',
      description: '150,000 coins',
      type: 'coins',
      price: 90,
      currency: 'gems',
      coinAmount: 150000,
      bonusAmount: 50000, // Buy 150k, get 50k bonus
      rarity: 'epic',
      purchased: false,
      firstPurchaseBonus: 75000,
    },
    
    {
      id: 'gems_pack_small',
      name: 'Small Gem Pack',
      description: '10 gems',
      type: 'gems',
      price: 0, // Placeholder - would be real money in production
      currency: 'gems',
      gemAmount: 10,
      rarity: 'rare',
      purchased: false,
      unlockedAtLevel: 20, // High level unlock
    },
    
    {
      id: 'theme_neon',
      name: 'Neon Theme',
      description: 'Classic neon casino theme',
      type: 'theme',
      price: 0,
      currency: 'gems',
      rarity: 'common',
      purchased: true, // Default theme
    },
    {
      id: 'theme_gold',
      name: 'Gold Theme',
      description: 'Luxurious gold casino theme',
      type: 'theme',
      price: 50,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      unlockedAtLevel: 5,
    },
    {
      id: 'theme_royal',
      name: 'Royal Theme',
      description: 'Royal purple casino theme',
      type: 'theme',
      price: 100,
      currency: 'gems',
      rarity: 'epic',
      purchased: false,
      unlockedAtLevel: 10,
    },
    {
      id: 'theme_diamond',
      name: 'Diamond Theme',
      description: 'Premium diamond-studded theme',
      type: 'theme',
      price: 200,
      currency: 'gems',
      rarity: 'legendary',
      purchased: false,
      unlockedAtLevel: 15,
    },
    
    {
      id: 'table_classic',
      name: 'Classic Table',
      description: 'Classic casino table',
      type: 'table',
      price: 0,
      currency: 'gems',
      rarity: 'common',
      purchased: true,
      isFree: true,
    },
    {
      id: 'table_classic_green',
      name: 'Classic Green Table',
      description: 'Traditional casino green felt',
      type: 'table',
      price: 30,
      currency: 'gems',
      rarity: 'common',
      purchased: false,
      unlockedAtLevel: 3,
    },
    {
      id: 'table_red_velvet',
      name: 'Red Velvet Table',
      description: 'Luxurious red velvet table',
      type: 'table',
      price: 80,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      unlockedAtLevel: 7,
    },
    {
      id: 'table_golden',
      name: 'Golden Table',
      description: 'Premium golden table surface',
      type: 'table',
      price: 200,
      currency: 'gems',
      rarity: 'epic',
      purchased: false,
      unlockedAtLevel: 15,
    },
    
    {
      id: 'chips_classic',
      name: 'Classic Chips',
      description: 'Traditional casino chips',
      type: 'chip',
      price: 0,
      currency: 'gems',
      rarity: 'common',
      purchased: true,
      isFree: true,
    },
    {
      id: 'chips_funny_blue',
      name: 'Funny Blue Chips',
      description: 'Playful blue casino chips',
      type: 'chip',
      price: 50,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      unlockedAtLevel: 3,
    },
    {
      id: 'chips_funny_pink',
      name: 'Funny Pink Chips',
      description: 'Cheerful pink casino chips',
      type: 'chip',
      price: 50,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      unlockedAtLevel: 3,
    },
    
    {
      id: 'booster_coin_2x_1h',
      name: '2x Coins (1 Hour)',
      description: 'Double all coin earnings for 1 hour',
      type: 'booster',
      price: 20,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      boosterEffect: {
        type: 'coin_multiplier',
        value: 2.0,
        duration: 60, // 60 minutes
      },
      uses: 1,
    },
    {
      id: 'booster_coin_1.5x_3h',
      name: '1.5x Coins (3 Hours)',
      description: '1.5x coin earnings for 3 hours',
      type: 'booster',
      price: 30,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      boosterEffect: {
        type: 'coin_multiplier',
        value: 1.5,
        duration: 180,
      },
      uses: 1,
    },
    {
      id: 'booster_xp_2x_1h',
      name: '2x XP (1 Hour)',
      description: 'Double XP gain for 1 hour',
      type: 'booster',
      price: 15,
      currency: 'gems',
      rarity: 'common',
      purchased: false,
      boosterEffect: {
        type: 'xp_boost',
        value: 2.0,
        duration: 60,
      },
      uses: 1,
    },
    {
      id: 'booster_roulette_win_20pct',
      name: 'Roulette Win Bonus',
      description: '+20% on all roulette wins (5 games)',
      type: 'booster',
      price: 25,
      currency: 'gems',
      rarity: 'rare',
      purchased: false,
      boosterEffect: {
        type: 'roulette_bonus',
        value: 0.20,
      },
      uses: 5, // 5 games
    },
    {
      id: 'booster_wheel_free_spins',
      name: 'Free Wheel Spins',
      description: '3 free wheel spins (no cooldown)',
      type: 'booster',
      price: 35,
      currency: 'gems',
      rarity: 'epic',
      purchased: false,
      boosterEffect: {
        type: 'free_spins',
        value: 3,
      },
      uses: 1,
    },
    
    {
      id: 'bundle_starter',
      name: 'Starter Bundle',
      description: 'Perfect for new players',
      type: 'bundle',
      price: 50,
      originalPrice: 75,
      currency: 'gems',
      discountPercent: 33,
      rarity: 'rare',
      purchased: false,
      bundleContent: {
        coins: 20000,
        gems: 5,
        items: ['theme_gold', 'chips_classic'],
        boosters: [
          { type: 'coin_multiplier', value: 1.5, duration: 60 },
          { type: 'xp_boost', value: 2.0, duration: 60 },
        ],
      },
      firstPurchaseBonus: 10, // +10 gems bonus
    },
    {
      id: 'bundle_premium',
      name: 'Premium Bundle',
      description: 'Ultimate value package',
      type: 'bundle',
      price: 150,
      originalPrice: 250,
      currency: 'gems',
      discountPercent: 40,
      rarity: 'epic',
      purchased: false,
      unlockedAtLevel: 10,
      bundleContent: {
        coins: 100000,
        gems: 25,
        items: ['theme_royal', 'table_red_velvet', 'wheel_neon'],
        boosters: [
          { type: 'coin_multiplier', value: 2.0, duration: 180 },
          { type: 'roulette_bonus', value: 0.20 },
        ],
      },
      firstPurchaseBonus: 50, // +50 gems bonus
    },
    {
      id: 'bundle_legendary',
      name: 'Legendary Bundle',
      description: 'The ultimate collection',
      type: 'bundle',
      price: 400,
      originalPrice: 600,
      currency: 'gems',
      discountPercent: 33,
      rarity: 'legendary',
      purchased: false,
      unlockedAtLevel: 20,
      bundleContent: {
        coins: 500000,
        gems: 100,
        items: ['theme_diamond', 'table_golden', 'wheel_royal'],
        boosters: [
          { type: 'coin_multiplier', value: 2.5, duration: 360 },
          { type: 'gem_multiplier', value: 1.5, duration: 360 },
          { type: 'xp_boost', value: 3.0, duration: 180 },
        ],
      },
      firstPurchaseBonus: 150, // +150 gems bonus
    },
    
    {
      id: 'free_coins_daily',
      name: 'Daily Free Coins',
      description: 'Claim 1,000 free coins',
      type: 'coins',
      price: 0,
      currency: 'coins',
      coinAmount: 1000,
      rarity: 'common',
      purchased: false,
      isFree: true,
      cooldownHours: 24,
    },
    {
      id: 'free_gems_weekly',
      name: 'Weekly Free Gems',
      description: 'Claim 5 free gems',
      type: 'gems',
      price: 0,
      currency: 'gems',
      gemAmount: 5,
      rarity: 'rare',
      purchased: false,
      isFree: true,
      cooldownHours: 168, // 7 days
      unlockedAtLevel: 5,
    },
  ],
  shopState: {
    dailyDeals: [],
    dailyDealsResetAt: new Date(),
    firstPurchaseCompleted: false,
    activeBoosters: [],
    freeItemCooldowns: {},
    freeWheelSpins: 0,
  },
  currentTheme: 'theme_neon',
  currentTable: 'table_classic',
  currentChips: 'chips_classic',
  themes: [
    {
      id: 'theme_neon',
      name: 'Neon',
      primaryColor: '#00FFFF',
      secondaryColor: '#FF00FF',
      accentColor: '#FFFF00',
      backgroundColor: '#0a0a0a',
      tableColor: '#1a1a2e',
      chipColors: ['#FF00FF', '#00FFFF', '#FFFF00', '#FF0000'],
    },
    {
      id: 'theme_gold',
      name: 'Gold',
      primaryColor: '#FFD700',
      secondaryColor: '#FFA500',
      accentColor: '#FF8C00',
      backgroundColor: '#1a1a1a',
      tableColor: '#2d2d2d',
      chipColors: ['#FFD700', '#FFA500', '#C0C0C0', '#8B7355'],
    },
    {
      id: 'theme_royal',
      name: 'Royal',
      primaryColor: '#9370DB',
      secondaryColor: '#BA55D3',
      accentColor: '#DA70D6',
      backgroundColor: '#0f0f1a',
      tableColor: '#1a1a2e',
      chipColors: ['#9370DB', '#BA55D3', '#DA70D6', '#8B008B'],
    },
  ],
  selectedDifficulty: undefined,
  ballSkins: [
    {
      id: 'skin_default',
      name: 'Default',
      description: 'Classic cyan ball',
      color: '#00FFFF',
      price: 0,
      currency: 'coins',
      purchased: true,
    },
    {
      id: 'skin_neon_pink',
      name: 'Neon Pink',
      description: 'Vibrant pink ball',
      color: '#FF00FF',
      price: 500,
      currency: 'coins',
      purchased: false,
    },
    {
      id: 'skin_neon_yellow',
      name: 'Neon Yellow',
      description: 'Bright yellow ball',
      color: '#FFFF00',
      price: 500,
      currency: 'coins',
      purchased: false,
    },
    {
      id: 'skin_neon_green',
      name: 'Neon Green',
      description: 'Electric green ball',
      color: '#00FF00',
      price: 750,
      currency: 'coins',
      purchased: false,
    },
    {
      id: 'skin_red',
      name: 'Crimson',
      description: 'Deep red ball',
      color: '#FF0000',
      price: 750,
      currency: 'coins',
      purchased: false,
    },
    {
      id: 'skin_blue',
      name: 'Ocean Blue',
      description: 'Cool blue ball',
      color: '#0000FF',
      price: 750,
      currency: 'coins',
      purchased: false,
    },
    {
      id: 'skin_gold',
      name: 'Gold',
      description: 'Luxurious gold ball',
      color: '#FFD700',
      price: 2000,
      currency: 'coins',
      purchased: false,
      unlockedAtLevel: 5,
    },
    {
      id: 'skin_rainbow',
      name: 'Rainbow',
      description: 'Colorful rainbow ball',
      color: '#FF00FF',
      price: 5000,
      currency: 'coins',
      purchased: false,
      unlockedAtLevel: 10,
    },
  ],
  selectedBallSkin: 'skin_default',
  upgrades: [
    {
      id: 'upgrade_coin_multiplier',
      type: 'coin_multiplier',
      category: 'earnings_boosters',
      name: 'Coin Multiplier',
      description: 'Increase all coin earnings by +5% per level',
      icon: '💰',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 500,
      priceMultiplier: 1.5,
      currency: 'coins',
      unlockedAtLevel: 1,
      effectValues: [1.0, 1.05, 1.10, 1.15, 1.20, 1.25, 1.30, 1.35, 1.40, 1.45, 1.50], // +5% per level, max +50%
    },
    {
      id: 'upgrade_gem_multiplier',
      type: 'gem_multiplier',
      category: 'earnings_boosters',
      name: 'Gem Multiplier',
      description: 'Increase all gem earnings by +3% per level',
      icon: '💎',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 10,
      priceMultiplier: 1.8,
      currency: 'gems',
      unlockedAtLevel: 5,
      effectValues: [1.0, 1.03, 1.06, 1.09, 1.12, 1.15, 1.18, 1.21, 1.24, 1.27, 1.30], // +3% per level, max +30%
    },
    {
      id: 'upgrade_daily_bonus_boost',
      type: 'daily_bonus_boost',
      category: 'earnings_boosters',
      name: 'Daily Bonus Boost',
      description: 'Increase daily bonus rewards by +10% per level',
      icon: '🎁',
      maxLevel: 5,
      currentLevel: 0,
      basePrice: 1000,
      priceMultiplier: 2.0,
      currency: 'coins',
      unlockedAtLevel: 3,
      effectValues: [1.0, 1.10, 1.20, 1.30, 1.40, 1.50], // +10% per level, max +50%
    },
    {
      id: 'upgrade_win_streak_bonus',
      type: 'win_streak_bonus',
      category: 'earnings_boosters',
      name: 'Win Streak Bonus',
      description: 'Earn +2% bonus per win streak level',
      icon: '🔥',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 2000,
      priceMultiplier: 1.6,
      currency: 'coins',
      unlockedAtLevel: 7,
      effectValues: [0, 0.02, 0.04, 0.06, 0.08, 0.10, 0.12, 0.14, 0.16, 0.18, 0.20], // +2% per level, max +20%
    },
    
    {
      id: 'upgrade_roulette_win_bonus',
      type: 'roulette_win_bonus',
      category: 'roulette',
      name: 'Roulette Win Bonus',
      description: 'Increase roulette winnings by +2% per level',
      icon: '🎰',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 1500,
      priceMultiplier: 1.7,
      currency: 'coins',
      unlockedAtLevel: 2,
      effectValues: [0, 0.02, 0.04, 0.06, 0.08, 0.10, 0.12, 0.14, 0.16, 0.18, 0.20], // +2% per level, max +20%
    },
    {
      id: 'upgrade_roulette_bet_limit',
      type: 'roulette_bet_limit',
      category: 'roulette',
      name: 'Higher Bet Limits',
      description: 'Increase maximum bet by +50% per level',
      icon: '📈',
      maxLevel: 5,
      currentLevel: 0,
      basePrice: 3000,
      priceMultiplier: 2.2,
      currency: 'coins',
      unlockedAtLevel: 5,
      effectValues: [1.0, 1.5, 2.0, 2.5, 3.0, 3.5], // +50% per level, max 3.5x
    },
    {
      id: 'upgrade_roulette_lucky_number',
      type: 'roulette_lucky_number',
      category: 'roulette',
      name: 'Lucky Number',
      description: 'Unlock ability to set a lucky number with +5% bonus',
      icon: '🍀',
      maxLevel: 1,
      currentLevel: 0,
      basePrice: 5000,
      priceMultiplier: 1.0,
      currency: 'gems',
      unlockedAtLevel: 8,
      effectValues: [0, 0.05], // 0 = off, 0.05 = +5% bonus
    },
    {
      id: 'upgrade_roulette_double_zero',
      type: 'roulette_double_zero',
      category: 'roulette',
      name: 'Double Zero Betting',
      description: 'Unlock ability to bet on double zero (00)',
      icon: '🎯',
      maxLevel: 1,
      currentLevel: 0,
      basePrice: 15,
      priceMultiplier: 1.0,
      currency: 'gems',
      unlockedAtLevel: 10,
      effectValues: [0, 1], // 0 = locked, 1 = unlocked
    },
    
    {
      id: 'upgrade_blackjack_insurance_discount',
      type: 'blackjack_insurance_discount',
      category: 'blackjack',
      name: 'Insurance Discount',
      description: 'Reduce insurance cost by -5% per level',
      icon: '🛡️',
      maxLevel: 5,
      currentLevel: 0,
      basePrice: 2000,
      priceMultiplier: 1.8,
      currency: 'coins',
      unlockedAtLevel: 4,
      effectValues: [0, 0.05, 0.10, 0.15, 0.20, 0.25], // -5% per level, max -25%
    },
    {
      id: 'upgrade_blackjack_double_down_bonus',
      type: 'blackjack_double_down_bonus',
      category: 'blackjack',
      name: 'Double Down Bonus',
      description: 'Increase double down winnings by +3% per level',
      icon: '⚡',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 2500,
      priceMultiplier: 1.6,
      currency: 'coins',
      unlockedAtLevel: 3,
      effectValues: [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18, 0.21, 0.24, 0.27, 0.30], // +3% per level, max +30%
    },
    {
      id: 'upgrade_blackjack_split_bonus',
      type: 'blackjack_split_bonus',
      category: 'blackjack',
      name: 'Split Bonus',
      description: 'Increase split hand winnings by +4% per level',
      icon: '✂️',
      maxLevel: 5,
      currentLevel: 0,
      basePrice: 3500,
      priceMultiplier: 2.0,
      currency: 'coins',
      unlockedAtLevel: 6,
      effectValues: [0, 0.04, 0.08, 0.12, 0.16, 0.20], // +4% per level, max +20%
    },
    {
      id: 'upgrade_blackjack_blackjack_payout',
      type: 'blackjack_blackjack_payout',
      category: 'blackjack',
      name: 'Blackjack Payout',
      description: 'Increase blackjack payout from 1.5x to 2.0x',
      icon: '👑',
      maxLevel: 1,
      currentLevel: 0,
      basePrice: 20,
      priceMultiplier: 1.0,
      currency: 'gems',
      unlockedAtLevel: 12,
      effectValues: [1.5, 2.0], // Standard 1.5x -> Premium 2.0x
    },
    
    {
      id: 'upgrade_wheel_cooldown_reduction',
      type: 'wheel_cooldown_reduction',
      category: 'wheel',
      name: 'Faster Spins',
      description: 'Reduce wheel cooldown by -5% per level',
      icon: '⏱️',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 1000,
      priceMultiplier: 1.5,
      currency: 'coins',
      unlockedAtLevel: 2,
      effectValues: [0, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45, 0.50], // -5% per level, max -50%
    },
    {
      id: 'upgrade_wheel_bonus_spins',
      type: 'wheel_bonus_spins',
      category: 'wheel',
      name: 'Bonus Spins',
      description: 'Gain +1 free spin per day per level',
      icon: '🎡',
      maxLevel: 5,
      currentLevel: 0,
      basePrice: 5,
      priceMultiplier: 2.5,
      currency: 'gems',
      unlockedAtLevel: 6,
      effectValues: [0, 1, 2, 3, 4, 5], // +1 spin per level, max +5
    },
    {
      id: 'upgrade_wheel_multiplier',
      type: 'wheel_multiplier',
      category: 'wheel',
      name: 'Wheel Multiplier',
      description: 'Increase wheel rewards by +10% per level',
      icon: '🎲',
      maxLevel: 5,
      currentLevel: 0,
      basePrice: 4000,
      priceMultiplier: 2.0,
      currency: 'coins',
      unlockedAtLevel: 4,
      effectValues: [1.0, 1.10, 1.20, 1.30, 1.40, 1.50], // +10% per level, max +50%
    },
    
    {
      id: 'upgrade_xp_boost',
      type: 'xp_boost',
      category: 'profile',
      name: 'XP Boost',
      description: 'Increase XP gain by +10% per level',
      icon: '⭐',
      maxLevel: 10,
      currentLevel: 0,
      basePrice: 800,
      priceMultiplier: 1.4,
      currency: 'coins',
      unlockedAtLevel: 1,
      effectValues: [1.0, 1.10, 1.20, 1.30, 1.40, 1.50, 1.60, 1.70, 1.80, 1.90, 2.0], // +10% per level, max +100%
    },
    {
      id: 'upgrade_level_up_rewards',
      type: 'level_up_rewards',
      category: 'profile',
      name: 'Level Up Rewards',
      description: 'Increase level up rewards by +25% per level',
      icon: '🎁',
      maxLevel: 4,
      currentLevel: 0,
      basePrice: 10,
      priceMultiplier: 2.0,
      currency: 'gems',
      unlockedAtLevel: 5,
      effectValues: [1.0, 1.25, 1.50, 1.75, 2.0], // +25% per level, max +100%
    },
    {
      id: 'upgrade_unlock_premium_features',
      type: 'unlock_premium_features',
      category: 'profile',
      name: 'Premium Features',
      description: 'Unlock premium themes, avatars, and exclusive content',
      icon: '👑',
      maxLevel: 1,
      currentLevel: 0,
      basePrice: 50,
      priceMultiplier: 1.0,
      currency: 'gems',
      unlockedAtLevel: 15,
      effectValues: [0, 1], // 0 = locked, 1 = unlocked
    },
  ],
  stats: {
    gamesPlayed: 0,
    gamesWon: 0,
    gamesLost: 0,
    bestScore: 0,
    fastestTime: Infinity,
    totalCoinsEarned: 0,
    totalTubesCompleted: 0,
    perfectGames: 0,
    currentWinStreak: 0,
    longestWinStreak: 0,
    difficultyStats: {
      easy: { played: 0, won: 0, bestTime: Infinity },
      medium: { played: 0, won: 0, bestTime: Infinity },
      hard: { played: 0, won: 0, bestTime: Infinity },
    },
    rouletteStats: {
      spins: 0,
      wins: 0,
      losses: 0,
      totalBets: 0,
      totalWins: 0,
      biggestWin: 0,
    },
    blackjackStats: {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      pushes: 0,
      blackjacks: 0,
      totalBets: 0,
      totalWins: 0,
      biggestWin: 0,
    },
    wheelOfFortuneStats: {
      spins: 0,
      totalWins: 0,
      biggestWin: 0,
    },
    teenPattiStats: {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      totalBets: 0,
      totalWins: 0,
      biggestWin: 0,
    },
  },
};

class GameStateManager {
  private state: GameState = defaultState;
  private listeners: Set<(state: GameState) => void> = new Set();

  async initialize(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (!stored) {
        // First launch - set defaultState and save it
        // Create a deep copy of defaultState
        const defaultStateCopy = JSON.parse(JSON.stringify(defaultState));
        // Ensure Date objects are properly set
        defaultStateCopy.shopState.dailyDealsResetAt = new Date().toISOString();
        // Ensure classic chips are set as default
        defaultStateCopy.currentChips = 'chips_classic';
        // Ensure chips_classic is purchased
        const chipsClassicItem = defaultStateCopy.shopItems.find((item: ShopItem) => item.id === 'chips_classic');
        if (chipsClassicItem) {
          chipsClassicItem.purchased = true;
        }
        this.state = defaultStateCopy;
        await this.save();
        this.initializeShopState();
        this.notifyListeners();
        return;
      }
      
      // Subsequent launches - load saved state directly
      const parsed = JSON.parse(stored);
      
      // Restore Date objects and ensure all required fields exist
      this.state = {
        ...parsed,
        economy: parsed.economy || defaultState.economy,
        stats: parsed.stats ? {
          ...parsed.stats,
          difficultyStats: {
            easy: parsed.stats.difficultyStats?.easy || defaultState.stats.difficultyStats.easy,
            medium: parsed.stats.difficultyStats?.medium || defaultState.stats.difficultyStats.medium,
            hard: parsed.stats.difficultyStats?.hard || defaultState.stats.difficultyStats.hard,
          },
          rouletteStats: parsed.stats.rouletteStats || defaultState.stats.rouletteStats,
          blackjackStats: parsed.stats.blackjackStats || defaultState.stats.blackjackStats,
          wheelOfFortuneStats: parsed.stats.wheelOfFortuneStats || defaultState.stats.wheelOfFortuneStats,
          teenPattiStats: parsed.stats.teenPattiStats || defaultState.stats.teenPattiStats,
        } : defaultState.stats,
        upgrades: parsed.upgrades || defaultState.upgrades,
        shopState: parsed.shopState ? {
          ...parsed.shopState,
          dailyDealsResetAt: parsed.shopState.dailyDealsResetAt 
            ? new Date(parsed.shopState.dailyDealsResetAt) 
            : new Date(),
          freeItemCooldowns: parsed.shopState.freeItemCooldowns 
            ? Object.keys(parsed.shopState.freeItemCooldowns).reduce((acc: any, key: string) => {
                const cooldownValue = parsed.shopState.freeItemCooldowns[key];
                acc[key] = cooldownValue instanceof Date ? cooldownValue : new Date(cooldownValue);
                return acc;
              }, {})
            : {},
          freeWheelSpins: parsed.shopState.freeWheelSpins || 0,
          activeBoosters: (parsed.shopState.activeBoosters || []).map((b: any) => ({
            ...b,
            expiresAt: b.expiresAt instanceof Date ? b.expiresAt : new Date(b.expiresAt),
          })),
        } : defaultState.shopState,
        shopItems: parsed.shopItems || defaultState.shopItems,
        themes: parsed.themes || defaultState.themes,
        achievements: parsed.achievements || defaultState.achievements,
        dailyReward: parsed.dailyReward || defaultState.dailyReward,
        rouletteHistory: parsed.rouletteHistory || defaultState.rouletteHistory,
        currentRouletteBets: parsed.currentRouletteBets || defaultState.currentRouletteBets,
        wheelSpins: parsed.wheelSpins || defaultState.wheelSpins,
        ballSkins: parsed.ballSkins || defaultState.ballSkins,
        selectedBallSkin: parsed.selectedBallSkin || defaultState.selectedBallSkin,
        currentTheme: parsed.currentTheme || defaultState.currentTheme,
        currentTable: parsed.currentTable || defaultState.currentTable,
        currentChips: parsed.currentChips || 'chips_classic',
      };
      
      // Ensure classic chips are always available and set as default if not set
      if (!this.state.currentChips) {
        this.state.currentChips = 'chips_classic';
      }
      // Ensure chips_classic is purchased
      const chipsClassicItem = this.state.shopItems.find((item: ShopItem) => item.id === 'chips_classic');
      if (chipsClassicItem) {
        chipsClassicItem.purchased = true;
      }
      
      if (!this.state.shopState) {
        this.state.shopState = defaultState.shopState;
      }
      if (this.state.shopState.freeWheelSpins === undefined) {
        this.state.shopState.freeWheelSpins = 0;
      }
      this.initializeShopState();
      this.notifyListeners();
    } catch (error) {
      console.error('Error loading game state:', error);
      // On error, reset to defaultState and save it
      const defaultStateCopy = JSON.parse(JSON.stringify(defaultState));
      defaultStateCopy.shopState.dailyDealsResetAt = new Date().toISOString();
      defaultStateCopy.currentChips = 'chips_classic';
      const chipsClassicItem = defaultStateCopy.shopItems.find((item: ShopItem) => item.id === 'chips_classic');
      if (chipsClassicItem) {
        chipsClassicItem.purchased = true;
      }
      this.state = defaultStateCopy;
      await this.save();
      this.initializeShopState();
      this.notifyListeners();
    }
  }

  private async save(): Promise<void> {
    try {
      if (!this.state.stats) {
        this.state.stats = defaultState.stats;
      }
      
      if (!this.state.stats.rouletteStats) {
        this.state.stats.rouletteStats = defaultState.stats.rouletteStats;
      }
      if (!this.state.stats.blackjackStats) {
        this.state.stats.blackjackStats = defaultState.stats.blackjackStats;
      }
      if (!this.state.stats.wheelOfFortuneStats) {
        this.state.stats.wheelOfFortuneStats = defaultState.stats.wheelOfFortuneStats;
      }
      if (!this.state.stats.difficultyStats) {
        this.state.stats.difficultyStats = defaultState.stats.difficultyStats;
      }
      
      // Ensure shopState is initialized
      if (!this.state.shopState) {
        this.state.shopState = {
          dailyDeals: [],
          dailyDealsResetAt: new Date(),
          firstPurchaseCompleted: false,
          activeBoosters: [],
          freeItemCooldowns: {},
          freeWheelSpins: 0,
        };
      }
      
      // Ensure activeBoosters array exists
      if (!this.state.shopState.activeBoosters) {
        this.state.shopState.activeBoosters = [];
      }
      
      // Ensure freeWheelSpins is set
      if (this.state.shopState.freeWheelSpins === undefined) {
        this.state.shopState.freeWheelSpins = 0;
      }
      
      // Ensure currentTheme, currentTable, and currentChips are preserved
      // (they should already be set, but ensure they're not lost)
      if (!this.state.currentChips) {
        this.state.currentChips = 'chips_classic';
      }
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (error) {
      console.error('Error saving game state:', error);
      // Retry once if save fails
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (retryError) {
        console.error('Error saving game state (retry failed):', retryError);
      }
    }
  }

  getState(): GameState {
    return { ...this.state };
  }

  subscribe(listener: (state: GameState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getState()));
  }

  addCoins(amount: number): void {
    this.state.economy.coins += amount;
    this.save();
    this.notifyListeners();
  }

  spendCoins(amount: number): boolean {
    if (this.state.economy.coins >= amount) {
      this.state.economy.coins -= amount;
      this.save();
      this.notifyListeners();
      return true;
    }
    return false;
  }

  addGems(amount: number): void {
    this.state.economy.gems += amount;
    this.save();
    this.notifyListeners();
  }

  spendGems(amount: number): boolean {
    if (this.state.economy.gems >= amount) {
      this.state.economy.gems -= amount;
      this.save();
      this.notifyListeners();
      return true;
    }
    return false;
  }

  addXP(amount: number): void {
    this.state.economy.xp += amount;
    const xpForNextLevel = this.getXPForLevel(this.state.economy.level + 1);
    if (this.state.economy.xp >= xpForNextLevel) {
      this.state.economy.level += 1;
      // TODO: Show level up animation/notification
    }
    this.save();
    this.notifyListeners();
  }

  getXPForLevel(level: number): number {
    // Exponential XP curve: 1000 * level^2
    return 1000 * level * level;
  }

  updateAchievement(achievementId: string, progress: number): void {
    const achievement = this.state.achievements.find(a => a.id === achievementId);
    if (achievement) {
      achievement.progress = Math.min(progress, achievement.target);
      if (achievement.progress >= achievement.target && !achievement.unlocked) {
        achievement.unlocked = true;
        achievement.unlockedAt = new Date();
        // TODO: Show achievement unlock notification
      }
      this.save();
      this.notifyListeners();
    }
  }

  canCollectDailyReward(): boolean {
    const lastDate = this.state.dailyReward.lastCollectionDate;
    if (!lastDate) return true;
    
    const today = new Date();
    const lastCollection = new Date(lastDate);
    const daysDiff = Math.floor((today.getTime() - lastCollection.getTime()) / (1000 * 60 * 60 * 24));
    
    return daysDiff >= 1;
  }

  collectDailyReward(): { success: boolean; reward?: DailyReward } {
    if (!this.canCollectDailyReward()) {
      return { success: false };
    }

    const today = new Date();
    const lastDate = this.state.dailyReward.lastCollectionDate;
    let streak = this.state.dailyReward.currentStreak;

    if (lastDate) {
      const lastCollection = new Date(lastDate);
      const daysDiff = Math.floor((today.getTime() - lastCollection.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        streak += 1;
      } else {
        streak = 1; // Reset streak if more than 1 day passed
      }
    } else {
      streak = 1;
    }

    const dayIndex = Math.min(streak - 1, this.state.dailyReward.rewards.length - 1);
    const reward = this.state.dailyReward.rewards[dayIndex];

    if (!reward.collected || dayIndex < streak - 1) {
      reward.collected = true;
      reward.collectedAt = today;
      this.state.dailyReward.currentStreak = streak;
      this.state.dailyReward.lastCollectionDate = today;

      this.addCoins(reward.coins);
      if (reward.gems) {
        this.addGems(reward.gems);
      }

      this.save();
      this.notifyListeners();
      return { success: true, reward };
    }

    return { success: false };
  }

  addRouletteSpin(spin: any): void {
    this.state.rouletteHistory = [spin, ...this.state.rouletteHistory].slice(0, 20);
    this.save();
    this.notifyListeners();
  }

  addWheelSpin(spin: any): void {
    this.state.wheelSpins = [spin, ...this.state.wheelSpins].slice(0, 10);
    this.save();
    this.notifyListeners();
  }

  // Ball Skin methods
  purchaseBallSkin(skinId: string): boolean {
    const skin = this.state.ballSkins.find(s => s.id === skinId);
    if (!skin) return false;
    
    if (skin.purchased) {
      // Already purchased, just select it
      this.state.selectedBallSkin = skinId;
      this.save();
      this.notifyListeners();
      return true;
    }
    
    if (skin.unlockedAtLevel && this.state.economy.level < skin.unlockedAtLevel) {
      return false; // Level requirement not met
    }
    
    const success = skin.currency === 'coins'
      ? this.spendCoins(skin.price)
      : this.spendGems(skin.price);
    
    if (success) {
      skin.purchased = true;
      this.state.selectedBallSkin = skinId;
      this.save();
      this.notifyListeners();
      return true;
    }
    
    return false;
  }
  
  selectBallSkin(skinId: string): boolean {
    const skin = this.state.ballSkins.find(s => s.id === skinId);
    if (!skin || !skin.purchased) return false;
    
    this.state.selectedBallSkin = skinId;
    this.save();
    this.notifyListeners();
    return true;
  }
  
  getSelectedBallSkin(): BallSkin | null {
    return this.state.ballSkins.find(s => s.id === this.state.selectedBallSkin) || null;
  }

  // Stats methods
  recordGameResult(
    result: 'won' | 'lost',
    score: number,
    timeSeconds: number,
    coinsEarned: number,
    tubesCompleted: number,
    perfectGame: boolean,
    difficulty: DifficultyLevel
  ): void {
    // Ensure stats are initialized
    if (!this.state.stats) {
      this.state.stats = { ...defaultState.stats };
    }
    if (!this.state.stats.difficultyStats) {
      this.state.stats.difficultyStats = { ...defaultState.stats.difficultyStats };
    }
    
    const stats = this.state.stats;
    
    stats.gamesPlayed += 1;
    stats.totalCoinsEarned += coinsEarned;
    stats.totalTubesCompleted += tubesCompleted;
    
    if (result === 'won') {
      stats.gamesWon += 1;
      stats.currentWinStreak += 1;
      if (stats.currentWinStreak > stats.longestWinStreak) {
        stats.longestWinStreak = stats.currentWinStreak;
      }
      
      // Update best score
      if (score > stats.bestScore) {
        stats.bestScore = score;
      }
      
      // Update fastest time (lower is better)
      if (timeSeconds < stats.fastestTime) {
        stats.fastestTime = timeSeconds;
      }
      
      // Update difficulty-specific stats
      const diffStats = stats.difficultyStats[difficulty];
      if (!diffStats) {
        stats.difficultyStats[difficulty] = { played: 0, won: 0, bestTime: Infinity };
      }
      diffStats.played += 1;
      diffStats.won += 1;
      if (timeSeconds < diffStats.bestTime) {
        diffStats.bestTime = timeSeconds;
      }
    } else {
      stats.gamesLost += 1;
      stats.currentWinStreak = 0;
      
      // Update difficulty-specific stats
      const diffStats = stats.difficultyStats[difficulty];
      if (!diffStats) {
        stats.difficultyStats[difficulty] = { played: 0, won: 0, bestTime: Infinity };
      }
      diffStats.played += 1;
    }
    
    if (perfectGame) {
      stats.perfectGames += 1;
    }
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  getStats(): GameStats {
    return { ...this.state.stats };
  }

  // Update statistics (for editing)
  updateStats(updatedStats: Partial<GameStats>): void {
    if (!this.state.stats) {
      this.state.stats = { ...defaultState.stats };
    }
    
    // Deep merge stats
    this.state.stats = {
      ...this.state.stats,
      ...updatedStats,
      difficultyStats: {
        ...this.state.stats.difficultyStats,
        ...(updatedStats.difficultyStats || {}),
      },
      rouletteStats: {
        ...this.state.stats.rouletteStats,
        ...(updatedStats.rouletteStats || {}),
      },
      blackjackStats: {
        ...this.state.stats.blackjackStats,
        ...(updatedStats.blackjackStats || {}),
      },
      wheelOfFortuneStats: {
        ...this.state.stats.wheelOfFortuneStats,
        ...(updatedStats.wheelOfFortuneStats || {}),
      },
      teenPattiStats: {
        ...this.state.stats.teenPattiStats,
        ...(updatedStats.teenPattiStats || {}),
      },
    };
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  // Clear all statistics
  clearStats(): void {
    this.state.stats = { ...defaultState.stats };
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  // Roulette statistics
  recordRouletteSpin(totalBet: number, totalWin: number): void {
    // Ensure stats are initialized
    if (!this.state.stats.rouletteStats) {
      this.state.stats.rouletteStats = { ...defaultState.stats.rouletteStats };
    }
    
    const stats = this.state.stats.rouletteStats;
    
    stats.spins += 1;
    stats.totalBets += totalBet;
    
    if (totalWin > 0) {
      stats.wins += 1;
      stats.totalWins += totalWin;
      if (totalWin > stats.biggestWin) {
        stats.biggestWin = totalWin;
      }
    } else {
      stats.losses += 1;
    }
    
    // Update overall stats
    this.state.stats.totalCoinsEarned += totalWin;
    if (totalWin > 0) {
      this.state.stats.gamesWon += 1;
      this.state.stats.currentWinStreak += 1;
      if (this.state.stats.currentWinStreak > this.state.stats.longestWinStreak) {
        this.state.stats.longestWinStreak = this.state.stats.currentWinStreak;
      }
    } else {
      this.state.stats.gamesLost += 1;
      this.state.stats.currentWinStreak = 0;
    }
    this.state.stats.gamesPlayed += 1;
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  // Blackjack statistics
  recordBlackjackGame(bet: number, result: 'win' | 'lose' | 'push' | 'blackjack', payout: number): void {
    // Ensure stats are initialized
    if (!this.state.stats.blackjackStats) {
      this.state.stats.blackjackStats = { ...defaultState.stats.blackjackStats };
    }
    
    const stats = this.state.stats.blackjackStats;
    
    stats.gamesPlayed += 1;
    stats.totalBets += bet;
    
    if (result === 'win' || result === 'blackjack') {
      stats.wins += 1;
      if (result === 'blackjack') {
        stats.blackjacks += 1;
      }
      stats.totalWins += payout;
      if (payout > stats.biggestWin) {
        stats.biggestWin = payout;
      }
    } else if (result === 'lose') {
      stats.losses += 1;
    } else if (result === 'push') {
      stats.pushes += 1;
    }
    
    // Update overall stats
    this.state.stats.totalCoinsEarned += payout;
    if (result === 'win' || result === 'blackjack') {
      this.state.stats.gamesWon += 1;
      this.state.stats.currentWinStreak += 1;
      if (this.state.stats.currentWinStreak > this.state.stats.longestWinStreak) {
        this.state.stats.longestWinStreak = this.state.stats.currentWinStreak;
      }
    } else if (result === 'lose') {
      this.state.stats.gamesLost += 1;
      this.state.stats.currentWinStreak = 0;
    }
    this.state.stats.gamesPlayed += 1;
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  // Wheel of Fortune statistics
  recordWheelSpin(winAmount: number): void {
    // Ensure stats are initialized
    if (!this.state.stats.wheelOfFortuneStats) {
      this.state.stats.wheelOfFortuneStats = { ...defaultState.stats.wheelOfFortuneStats };
    }
    
    const stats = this.state.stats.wheelOfFortuneStats;
    
    stats.spins += 1;
    stats.totalWins += winAmount;
    if (winAmount > stats.biggestWin) {
      stats.biggestWin = winAmount;
    }
    
    // Update overall stats
    this.state.stats.totalCoinsEarned += winAmount;
    this.state.stats.gamesWon += 1;
    this.state.stats.currentWinStreak += 1;
    if (this.state.stats.currentWinStreak > this.state.stats.longestWinStreak) {
      this.state.stats.longestWinStreak = this.state.stats.currentWinStreak;
    }
    this.state.stats.gamesPlayed += 1;
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  // Teen Patti statistics
  recordTeenPattiGame(bet: number, result: 'win' | 'lose' | 'tie', winAmount: number): void {
    // Ensure stats are initialized
    if (!this.state.stats.teenPattiStats) {
      this.state.stats.teenPattiStats = { ...defaultState.stats.teenPattiStats };
    }
    
    const stats = this.state.stats.teenPattiStats;
    
    stats.gamesPlayed += 1;
    stats.totalBets += bet;
    
    if (result === 'win') {
      stats.wins += 1;
      stats.totalWins += winAmount;
      if (winAmount > stats.biggestWin) {
        stats.biggestWin = winAmount;
      }
    } else if (result === 'lose') {
      stats.losses += 1;
    } else if (result === 'tie') {
      stats.ties += 1;
      stats.totalWins += bet; // Return bet on tie
    }
    
    // Update overall stats
    this.state.stats.totalCoinsEarned += winAmount;
    if (result === 'win') {
      this.state.stats.gamesWon += 1;
      this.state.stats.currentWinStreak += 1;
      if (this.state.stats.currentWinStreak > this.state.stats.longestWinStreak) {
        this.state.stats.longestWinStreak = this.state.stats.currentWinStreak;
      }
    } else if (result === 'lose') {
      this.state.stats.gamesLost += 1;
      this.state.stats.currentWinStreak = 0;
    }
    this.state.stats.gamesPlayed += 1;
    
    // Save to AsyncStorage
    this.save();
    this.notifyListeners();
  }

  getUpgradePrice(upgrade: Upgrade): number {
    if (upgrade.currentLevel >= upgrade.maxLevel) {
      return 0; // Already at max level
    }
    if (upgrade.calculatePrice) {
      return upgrade.calculatePrice(upgrade.currentLevel, upgrade.basePrice, upgrade.priceMultiplier);
    }
    // Calculate price for next level: basePrice * (multiplier ^ currentLevel)
    return calculateUpgradePrice(upgrade.currentLevel, upgrade.basePrice, upgrade.priceMultiplier);
  }

  getUpgradeById(id: string): Upgrade | undefined {
    return this.state.upgrades.find(u => u.id === id);
  }

  isUpgradeUnlocked(upgrade: Upgrade): boolean {
    if (!upgrade.unlockedAtLevel) return true;
    return this.state.economy.level >= upgrade.unlockedAtLevel;
  }

  isUpgradeMaxLevel(upgrade: Upgrade): boolean {
    return upgrade.currentLevel >= upgrade.maxLevel;
  }

  purchaseUpgrade(upgradeId: string): { success: boolean; message?: string } {
    const upgrade = this.state.upgrades.find(u => u.id === upgradeId);
    if (!upgrade) {
      return { success: false, message: 'Upgrade not found' };
    }
    
    // Check if upgrade is unlocked
    if (!this.isUpgradeUnlocked(upgrade)) {
      return { 
        success: false, 
        message: `Unlocks at level ${upgrade.unlockedAtLevel}` 
      };
    }
    
    if (this.isUpgradeMaxLevel(upgrade)) {
      return { 
        success: false, 
        message: 'Already at maximum level' 
      };
    }
    
    const price = this.getUpgradePrice(upgrade);
    if (price <= 0) {
      return { 
        success: false, 
        message: 'Invalid price' 
      };
    }
    
    const canAfford = upgrade.currency === 'coins'
      ? this.state.economy.coins >= price
      : this.state.economy.gems >= price;
    
    if (!canAfford) {
      return { 
        success: false, 
        message: 'Insufficient funds' 
      };
    }
    
    const success = upgrade.currency === 'coins'
      ? this.spendCoins(price)
      : this.spendGems(price);
    
    if (success) {
      upgrade.currentLevel += 1;
      this.save();
      this.notifyListeners();
      return { 
        success: true, 
        message: `${upgrade.name} upgraded to level ${upgrade.currentLevel}!` 
      };
    }
    
    return { 
      success: false, 
      message: 'Purchase failed' 
    };
  }

  getUpgradeEffects(): {
    globals: {
      coinMultiplier: number;
      gemMultiplier: number;
      dailyBonusMultiplier: number;
      winStreakBonus: number;
      xpMultiplier: number;
      levelUpRewardBonus: number;
      premiumFeaturesUnlocked: boolean;
    };
    roulette: {
      winBonus: number;
      betLimit: number;
      luckyNumber: boolean;
      doubleZero: boolean;
    };
    blackjack: {
      insuranceDiscount: number;
      doubleDownBonus: number;
      splitBonus: number;
      blackjackPayout: number;
    };
    wheel: {
      cooldownReduction: number;
      bonusSpins: number;
      multiplier: number;
    };
  } {
    const getUpgradeValue = (id: string, defaultValue: number | boolean = 0): number | boolean => {
      const upgrade = this.state.upgrades.find(u => u.id === id);
      if (!upgrade || !upgrade.effectValues) return defaultValue;
      return upgrade.effectValues[upgrade.currentLevel] ?? defaultValue;
    };

    return {
      globals: {
        coinMultiplier: (getUpgradeValue('upgrade_coin_multiplier', 1.0) as number),
        gemMultiplier: (getUpgradeValue('upgrade_gem_multiplier', 1.0) as number),
        dailyBonusMultiplier: (getUpgradeValue('upgrade_daily_bonus_boost', 1.0) as number),
        winStreakBonus: (getUpgradeValue('upgrade_win_streak_bonus', 0) as number),
        xpMultiplier: (getUpgradeValue('upgrade_xp_boost', 1.0) as number),
        levelUpRewardBonus: (getUpgradeValue('upgrade_level_up_rewards', 1.0) as number),
        premiumFeaturesUnlocked: (getUpgradeValue('upgrade_unlock_premium_features', false) as number) > 0,
      },
      roulette: {
        winBonus: (getUpgradeValue('upgrade_roulette_win_bonus', 0) as number),
        betLimit: (getUpgradeValue('upgrade_roulette_bet_limit', 1.0) as number),
        luckyNumber: (getUpgradeValue('upgrade_roulette_lucky_number', false) as number) > 0,
        doubleZero: (getUpgradeValue('upgrade_roulette_double_zero', false) as number) > 0,
      },
      blackjack: {
        insuranceDiscount: (getUpgradeValue('upgrade_blackjack_insurance_discount', 0) as number),
        doubleDownBonus: (getUpgradeValue('upgrade_blackjack_double_down_bonus', 0) as number),
        splitBonus: (getUpgradeValue('upgrade_blackjack_split_bonus', 0) as number),
        blackjackPayout: (getUpgradeValue('upgrade_blackjack_blackjack_payout', 1.5) as number),
      },
      wheel: {
        cooldownReduction: (getUpgradeValue('upgrade_wheel_cooldown_reduction', 0) as number),
        bonusSpins: (getUpgradeValue('upgrade_wheel_bonus_spins', 0) as number),
        multiplier: (getUpgradeValue('upgrade_wheel_multiplier', 1.0) as number),
      },
    };
  }

  // Shop methods
  initializeShopState(): void {
    if (!this.state.shopState) {
      this.state.shopState = {
        dailyDeals: [],
        dailyDealsResetAt: new Date(),
        firstPurchaseCompleted: false,
        activeBoosters: [],
        freeItemCooldowns: {},
        freeWheelSpins: 0,
      };
    }
    this.updateDailyDeals();
  }

  updateDailyDeals(): void {
    const now = new Date();
    const resetAt = new Date(this.state.shopState.dailyDealsResetAt);
    
    // Reset daily deals if it's a new day
    if (now.getTime() >= resetAt.getTime()) {
      // Select 3-5 random items as daily deals
      const eligibleItems = this.state.shopItems.filter(item => 
        !item.isFree && 
        item.type !== 'bundle' && // Bundles are special offers, not daily deals
        !item.purchased
      );
      
      const shuffled = [...eligibleItems].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, Math.min(5, eligibleItems.length));
      
      this.state.shopState.dailyDeals = selected.map(item => item.id);
      
      // Apply 20-40% discount to daily deals
      selected.forEach(item => {
        const discount = 20 + Math.floor(Math.random() * 21); // 20-40%
        item.discountPercent = discount;
        item.originalPrice = item.price;
        item.price = Math.floor(item.price * (1 - discount / 100));
        item.isDailyDeal = true;
      });
      
      // Set reset time to next day at midnight
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      this.state.shopState.dailyDealsResetAt = tomorrow;
      
      this.save();
    }
  }

  canClaimFreeItem(itemId: string): boolean {
    const item = this.state.shopItems.find(i => i.id === itemId);
    if (!item || !item.isFree) return false;
    
    const cooldown = this.state.shopState.freeItemCooldowns[itemId];
    if (!cooldown) return true;
    
    const now = new Date();
    const cooldownEnd = new Date(cooldown);
    return now.getTime() >= cooldownEnd.getTime();
  }

  claimFreeItem(itemId: string): boolean {
    if (!this.canClaimFreeItem(itemId)) return false;
    
    const item = this.state.shopItems.find(i => i.id === itemId);
    if (!item || !item.isFree) return false;
    
    // Grant rewards
    if (item.coinAmount) {
      this.addCoins(item.coinAmount);
    }
    if (item.gemAmount) {
      this.addGems(item.gemAmount);
    }
    
    // Set cooldown
    const now = new Date();
    const cooldownEnd = new Date(now);
    cooldownEnd.setHours(cooldownEnd.getHours() + (item.cooldownHours || 24));
    this.state.shopState.freeItemCooldowns[itemId] = cooldownEnd;
    
    this.save();
    this.notifyListeners();
    return true;
  }

  purchaseShopItem(itemId: string): { success: boolean; message?: string } {
    const item = this.state.shopItems.find(i => i.id === itemId);
    if (!item) {
      return { success: false, message: 'Item not found' };
    }
    
    // Check if already purchased (for non-consumables) or if it's a cosmetic item that can be activated
    if ((item.purchased || item.isFree) && (item.type === 'theme' || item.type === 'table' || item.type === 'chip')) {
      // Apply item if it's a theme/table/chips
      if (item.type === 'theme') {
        this.state.currentTheme = itemId;
        this.save();
        this.notifyListeners();
        return { success: true, message: 'Theme applied' };
      } else if (item.type === 'table') {
        this.state.currentTable = itemId;
        this.save();
        this.notifyListeners();
        return { success: true, message: 'Table applied' };
      } else if (item.type === 'chip') {
        this.state.currentChips = itemId;
        this.save();
        this.notifyListeners();
        return { success: true, message: 'Chips applied' };
      }
    }
    
    // Check if already purchased (for other non-consumables)
    if (item.purchased && item.type !== 'coins' && item.type !== 'gems' && item.type !== 'booster' && !item.isFree) {
      return { success: false, message: 'Already purchased' };
    }
    
    // Check level requirement
    if (item.unlockedAtLevel && this.state.economy.level < item.unlockedAtLevel) {
      return { success: false, message: `Unlocks at level ${item.unlockedAtLevel}` };
    }
    
    // Check cooldown for free items
    if (item.isFree && !this.canClaimFreeItem(itemId)) {
      const cooldown = this.state.shopState.freeItemCooldowns[itemId];
      const hoursLeft = Math.ceil((new Date(cooldown).getTime() - new Date().getTime()) / (1000 * 60 * 60));
      return { success: false, message: `Available in ${hoursLeft} hours` };
    }
    
    // Handle free items
    if (item.isFree) {
      return this.claimFreeItem(itemId) 
        ? { success: true, message: 'Claimed successfully' }
        : { success: false, message: 'Cannot claim at this time' };
    }
    
    // Check if can afford
    const finalPrice = item.price;
    const canAfford = item.currency === 'coins'
      ? this.state.economy.coins >= finalPrice
      : this.state.economy.gems >= finalPrice;
    
    if (!canAfford) {
      return { success: false, message: 'Insufficient funds' };
    }
    
    // Spend currency
    const spent = item.currency === 'coins'
      ? this.spendCoins(finalPrice)
      : this.spendGems(finalPrice);
    
    if (!spent) {
      return { success: false, message: 'Purchase failed' };
    }
    
    // Handle first purchase bonus
    let bonusCoins = 0;
    let bonusGems = 0;
    if (!this.state.shopState.firstPurchaseCompleted && item.firstPurchaseBonus) {
      if (item.currency === 'coins') {
        bonusCoins = item.firstPurchaseBonus;
      } else {
        bonusGems = item.firstPurchaseBonus;
      }
      this.state.shopState.firstPurchaseCompleted = true;
    } else if (item.firstPurchaseBonus && item.purchaseCount === 0) {
      // First purchase of this specific item
      if (item.currency === 'coins') {
        bonusCoins = item.firstPurchaseBonus;
      } else {
        bonusGems = item.firstPurchaseBonus;
      }
    }
    
    // Grant rewards based on item type
    if (item.type === 'coins') {
      const coins = (item.coinAmount || 0) + (item.bonusAmount || 0) + bonusCoins;
      this.addCoins(coins);
    } else if (item.type === 'gems') {
      const gems = (item.gemAmount || 0) + bonusGems;
      this.addGems(gems);
    } else if (item.type === 'bundle') {
      // Handle bundle content
      if (item.bundleContent) {
        if (item.bundleContent.coins) {
          this.addCoins(item.bundleContent.coins + bonusCoins);
        }
        if (item.bundleContent.gems) {
          this.addGems(item.bundleContent.gems + bonusGems);
        }
        if (item.bundleContent.items) {
          // Mark bundled items as purchased
          item.bundleContent.items.forEach(bundledItemId => {
            const bundledItem = this.state.shopItems.find(i => i.id === bundledItemId);
            if (bundledItem) {
              bundledItem.purchased = true;
            }
          });
        }
        if (item.bundleContent.boosters) {
          // Activate boosters from bundle
          // Check if there's already an active booster (excluding free_spins)
          const activeBoosters = this.getActiveBoosters();
          const hasNonFreeSpinBooster = item.bundleContent.boosters.some(
            booster => booster.type !== 'free_spins'
          );
          if (hasNonFreeSpinBooster && activeBoosters.length > 0) {
            return { success: false, message: 'Only one of the boosters can be activated' };
          }
          item.bundleContent.boosters.forEach(booster => {
            this.activateBooster(itemId, booster);
          });
        }
      }
      item.purchased = true;
    } else if (item.type === 'booster') {
      // Activate booster
      if (item.boosterEffect) {
        // Check if there's already an active booster (excluding free_spins)
        if (item.boosterEffect.type !== 'free_spins') {
          const activeBoosters = this.getActiveBoosters();
          if (activeBoosters.length > 0) {
            return { success: false, message: 'Only one of the boosters can be activated' };
          }
        }
        this.activateBooster(itemId, item.boosterEffect);
      }
      // Don't mark as purchased - boosters are consumables
    } else {
      // Cosmetics and themes
      item.purchased = true;
      if (item.type === 'theme') {
        // Automatically apply theme when purchased
        this.state.currentTheme = itemId;
      } else if (item.type === 'table') {
        // Automatically apply table when purchased
        this.state.currentTable = itemId;
      } else if (item.type === 'chip') {
        // Automatically apply chips when purchased
        this.state.currentChips = itemId;
      }
    }
    
    // Update purchase count
    if (item.purchaseLimit) {
      item.purchaseCount = (item.purchaseCount || 0) + 1;
    }
    
    this.save();
    this.notifyListeners();
    
    const bonusMsg = (bonusCoins > 0 || bonusGems > 0) 
      ? ` + ${bonusCoins > 0 ? `${bonusCoins} coins` : ''}${bonusGems > 0 ? `${bonusGems} gems` : ''} bonus!`
      : '';
    
    return { success: true, message: `Purchase successful!${bonusMsg}` };
  }

  activateBooster(sourceItemId: string, effect: BoosterEffect): void {
    if (effect.type === 'free_spins') {
      // Add free wheel spins directly
      this.state.shopState.freeWheelSpins = (this.state.shopState.freeWheelSpins || 0) + (effect.value || 0);
      this.save();
      this.notifyListeners();
      return;
    }
    
    const expiresAt = new Date();
    if (effect.duration) {
      expiresAt.setMinutes(expiresAt.getMinutes() + effect.duration);
    } else {
      // Permanent until used (for game-based boosters)
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    }
    
    this.state.shopState.activeBoosters.push({
      itemId: sourceItemId,
      effect,
      expiresAt,
      usesRemaining: effect.type === 'roulette_bonus' || effect.type === 'blackjack_bonus' ? 5 : undefined,
    });
    
    this.save();
    this.notifyListeners();
  }

  getActiveBoosters(): Array<{
    itemId: string;
    effect: BoosterEffect;
    expiresAt: Date;
    usesRemaining?: number;
  }> {
    const now = new Date();
    // Remove expired boosters
    this.state.shopState.activeBoosters = this.state.shopState.activeBoosters.filter(booster => {
      if (booster.usesRemaining !== undefined && booster.usesRemaining <= 0) {
        return false;
      }
      return new Date(booster.expiresAt).getTime() > now.getTime();
    });
    
    return this.state.shopState.activeBoosters;
  }

  useBoosterUse(boosterItemId: string): void {
    const booster = this.state.shopState.activeBoosters.find(b => b.itemId === boosterItemId);
    if (booster && booster.usesRemaining !== undefined) {
      booster.usesRemaining -= 1;
      if (booster.usesRemaining <= 0) {
        this.state.shopState.activeBoosters = this.state.shopState.activeBoosters.filter(b => b.itemId !== boosterItemId);
      }
      this.save();
      this.notifyListeners();
    }
  }

  isBoosterActive(itemId: string): boolean {
    const activeBoosters = this.getActiveBoosters();
    return activeBoosters.some(b => b.itemId === itemId);
  }

  getBoosterStatus(itemId: string): { active: boolean; timeRemaining?: string; usesRemaining?: number } | null {
    const activeBoosters = this.getActiveBoosters();
    const booster = activeBoosters.find(b => b.itemId === itemId);
    
    if (!booster) {
      return null;
    }

    const now = new Date();
    const expiresAt = new Date(booster.expiresAt);
    const timeRemaining = expiresAt.getTime() - now.getTime();
    
    let timeRemainingText: string | undefined;
    if (timeRemaining > 0) {
      const minutes = Math.floor(timeRemaining / (1000 * 60));
      const hours = Math.floor(minutes / 60);
      if (hours > 0) {
        timeRemainingText = `${hours}h ${minutes % 60}m`;
      } else {
        timeRemainingText = `${minutes}m`;
      }
    }

    return {
      active: true,
      timeRemaining: timeRemainingText,
      usesRemaining: booster.usesRemaining,
    };
  }

  getShopItemPrice(itemId: string): number {
    const item = this.state.shopItems.find(i => i.id === itemId);
    if (!item) return 0;
    return item.price;
  }

  isDailyDeal(itemId: string): boolean {
    return this.state.shopState.dailyDeals.includes(itemId);
  }

  getFreeWheelSpins(): number {
    return this.state.shopState.freeWheelSpins || 0;
  }

  useFreeWheelSpin(): boolean {
    if (this.state.shopState.freeWheelSpins > 0) {
      this.state.shopState.freeWheelSpins -= 1;
      this.save();
      this.notifyListeners();
      return true;
    }
    return false;
  }

  addFreeWheelSpins(amount: number): void {
    this.state.shopState.freeWheelSpins = (this.state.shopState.freeWheelSpins || 0) + amount;
    this.save();
    this.notifyListeners();
  }

  getCurrentTheme(): GameTheme | undefined {
    return this.state.themes.find(t => t.id === this.state.currentTheme);
  }

  getCurrentChips(): string {
    return this.state.currentChips || 'chips_classic';
  }
}

export const gameStateManager = new GameStateManager();

