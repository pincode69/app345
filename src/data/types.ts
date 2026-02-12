export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type BoosterEffect = {
  type: 'coin_multiplier' | 'gem_multiplier' | 'xp_boost' | 'roulette_bonus' | 'blackjack_bonus' | 'free_spins';
  value: number;
  duration?: number; // in minutes
};

export type DailyReward = {
  day: number;
  coins: number;
  gems?: number;
  collected: boolean;
  collectedAt?: Date;
};

export type ShopItem = {
  id: string;
  name: string;
  description: string;
  type: 'coins' | 'gems' | 'theme' | 'table' | 'chip' | 'booster' | 'bundle';
  price: number;
  currency: 'coins' | 'gems';
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  purchased?: boolean;
  isFree?: boolean;
  coinAmount?: number;
  gemAmount?: number;
  bonusAmount?: number;
  firstPurchaseBonus?: number;
  unlockedAtLevel?: number;
  purchaseLimit?: number;
  purchaseCount?: number;
  cooldownHours?: number;
  discountPercent?: number;
  originalPrice?: number;
  isDailyDeal?: boolean;
  boosterEffect?: BoosterEffect;
  uses?: number;
  bundleContent?: {
    coins?: number;
    gems?: number;
    items?: string[];
    boosters?: BoosterEffect[];
  };
};

export type GameTheme = {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  tableColor: string;
  chipColors: string[];
};

export type BallSkin = {
  id: string;
  name: string;
  description: string;
  color: string;
  price: number;
  currency: 'coins' | 'gems';
  purchased: boolean;
  unlockedAtLevel?: number;
};

export type Upgrade = {
  id: string;
  type: string;
  category: string;
  name: string;
  description: string;
  icon: string;
  maxLevel: number;
  currentLevel: number;
  basePrice: number;
  priceMultiplier: number;
  currency: 'coins' | 'gems';
  unlockedAtLevel?: number;
  effectValues: number[];
  calculatePrice?: (level: number, basePrice: number, multiplier: number) => number;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  progress: number;
  target: number;
  unlockedAt?: Date;
};

export type RouletteStats = {
  spins: number;
  wins: number;
  losses: number;
  totalBets: number;
  totalWins: number;
  biggestWin: number;
};

export type BlackjackStats = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
  totalBets: number;
  totalWins: number;
  biggestWin: number;
};

export type WheelOfFortuneStats = {
  spins: number;
  totalWins: number;
  biggestWin: number;
};

export type TeenPattiStats = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  ties: number;
  totalBets: number;
  totalWins: number;
  biggestWin: number;
};

export type DifficultyStats = {
  played: number;
  won: number;
  bestTime: number;
};

export type GameStats = {
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  bestScore: number;
  fastestTime: number;
  totalCoinsEarned: number;
  totalTubesCompleted: number;
  perfectGames: number;
  currentWinStreak: number;
  longestWinStreak: number;
  difficultyStats: {
    easy: DifficultyStats;
    medium: DifficultyStats;
    hard: DifficultyStats;
  };
  rouletteStats: RouletteStats;
  blackjackStats: BlackjackStats;
  wheelOfFortuneStats: WheelOfFortuneStats;
  teenPattiStats: TeenPattiStats;
};

export type ActiveBooster = {
  itemId: string;
  effect: BoosterEffect;
  expiresAt: Date;
  usesRemaining?: number;
};

export type ShopState = {
  dailyDeals: string[];
  dailyDealsResetAt: Date;
  firstPurchaseCompleted: boolean;
  activeBoosters: ActiveBooster[];
  freeItemCooldowns: Record<string, Date>;
  freeWheelSpins: number;
};

export type GameState = {
  economy: {
    coins: number;
    gems: number;
    xp: number;
    level: number;
  };
  achievements: Achievement[];
  rouletteHistory: any[];
  currentRouletteBets: any[];
  wheelSpins: any[];
  dailyReward: {
    currentStreak: number;
    lastCollectionDate?: Date;
    rewards: DailyReward[];
  };
  shopItems: ShopItem[];
  shopState: ShopState;
  currentTheme: string;
  currentTable: string;
  currentChips: string;
  themes: GameTheme[];
  selectedDifficulty?: DifficultyLevel;
  ballSkins: BallSkin[];
  selectedBallSkin: string;
  upgrades: Upgrade[];
  stats: GameStats;
};

export type RouletteNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 
  11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 
  26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36;

export type BetType = 
  | 'number' 
  | 'red' 
  | 'black' 
  | 'even' 
  | 'odd' 
  | 'low' 
  | 'high' 
  | 'dozen1' 
  | 'dozen2' 
  | 'dozen3'
  | 'column1'
  | 'column2'
  | 'column3';

export interface RouletteBet {
  id: string;
  type: BetType;
  number?: RouletteNumber;
  amount: number;
  payout: number;
}

export interface RouletteSpin {
  number: RouletteNumber;
  timestamp: Date;
  bets: RouletteBet[];
  totalWin: number;
}

export interface WheelSector {
  id: number;
  label: string;
  value: number; // Coins reward
  probability: number; // 0-1
  angle: {
    from: number;
    to: number;
  }
}

export interface WheelSpin {
  sectorId: string;
  reward: number;
  timestamp: Date;
}
