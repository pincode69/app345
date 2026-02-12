// Teen Patti Game Logic

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  suit: Suit;
  rank: Rank;
}

export type HandRank =
  | 'trail' // Three of a Kind
  | 'pure_sequence' // Straight Flush
  | 'sequence' // Straight
  | 'color' // Flush
  | 'pair' // Pair
  | 'high_card'; // High Card

export interface HandResult {
  rank: HandRank;
  value: number; // For comparison (higher is better)
  description: string;
  cards: Card[];
}

// Create a standard 52-card deck
export function createDeck(): Card[] {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: Card[] = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ suit, rank });
    }
  }

  return shuffleDeck(deck);
}

// Shuffle deck using Fisher-Yates algorithm
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Deal 3 cards from deck
export function dealCards(deck: Card[], count: number = 3): { cards: Card[]; remainingDeck: Card[] } {
  const cards = deck.slice(0, count);
  const remainingDeck = deck.slice(count);
  return { cards, remainingDeck };
}

// Get numeric value of rank for comparison
function getRankValue(rank: Rank): number {
  const values: Record<Rank, number> = {
    'A': 1,
    '2': 2,
    '3': 3,
    '4': 4,
    '5': 5,
    '6': 6,
    '7': 7,
    '8': 8,
    '9': 9,
    '10': 10,
    'J': 11,
    'Q': 12,
    'K': 13,
  };
  return values[rank];
}

// Sort cards by rank value
function sortCardsByRank(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => getRankValue(a.rank) - getRankValue(b.rank));
}

// Check if three cards form a sequence (consecutive ranks)
function isSequence(cards: Card[]): boolean {
  const sorted = sortCardsByRank(cards);
  const values = sorted.map(c => getRankValue(c.rank));
  const ranks = sorted.map(c => c.rank);
  
  // Check for A-2-3 (lowest sequence, A as low)
  if (values[0] === 1 && values[1] === 2 && values[2] === 3) {
    return true;
  }
  
  // Check for A-K-Q (highest sequence, A as high)
  // When sorted by value, A=1, Q=12, K=13, so we need to check ranks directly
  if (ranks.includes('A') && ranks.includes('K') && ranks.includes('Q')) {
    return true;
  }
  
  // Check for regular sequences (no A in middle)
  // A cannot be in the middle of a sequence (K-A-2 is invalid)
  if (values[0] === 1 && values[1] !== 2) {
    return false; // A is first but not followed by 2
  }
  
  return values[1] === values[0] + 1 && values[2] === values[1] + 1;
}

// Check if all cards have the same suit
function isColor(cards: Card[]): boolean {
  return cards[0].suit === cards[1].suit && cards[1].suit === cards[2].suit;
}

// Check if cards form a pair
function hasPair(cards: Card[]): boolean {
  const ranks = cards.map(c => c.rank);
  return ranks[0] === ranks[1] || ranks[1] === ranks[2] || ranks[0] === ranks[2];
}

// Get pair rank (if exists)
function getPairRank(cards: Card[]): Rank | null {
  const sorted = sortCardsByRank(cards);
  if (sorted[0].rank === sorted[1].rank) return sorted[0].rank;
  if (sorted[1].rank === sorted[2].rank) return sorted[1].rank;
  return null;
}

// Check if cards form a trail (three of a kind)
function isTrail(cards: Card[]): boolean {
  return cards[0].rank === cards[1].rank && cards[1].rank === cards[2].rank;
}

// Get highest card rank
function getHighCard(cards: Card[]): Rank {
  const sorted = sortCardsByRank(cards);
  return sorted[2].rank; // Highest is last
}

// Evaluate hand and return result
export function evaluateHand(cards: Card[]): HandResult {
  if (cards.length !== 3) {
    throw new Error('Teen Patti requires exactly 3 cards');
  }

  const sorted = sortCardsByRank(cards);
  const isSeq = isSequence(cards);
  const isCol = isColor(cards);
  const isTr = isTrail(cards);
  const hasP = hasPair(cards);

  // Trail (Three of a Kind) - Highest rank
  if (isTr) {
    const rankValue = getRankValue(sorted[0].rank);
    return {
      rank: 'trail',
      value: 1000 + rankValue,
      description: `Trail (${sorted[0].rank}s)`,
      cards: sorted,
    };
  }

  // Pure Sequence (Straight Flush)
  if (isSeq && isCol) {
    // For A-K-Q, A is high (value 14), for A-2-3, 3 is high
    let highValue = getRankValue(sorted[2].rank);
    const ranks = sorted.map(c => c.rank);
    if (ranks.includes('A') && ranks.includes('K') && ranks.includes('Q')) {
      highValue = 14; // A as high card (A-K-Q is the highest sequence)
    } else if (ranks[0] === 'A' && ranks[1] === '2' && ranks[2] === '3') {
      highValue = getRankValue('3'); // 3 is high for A-2-3
    }
    return {
      rank: 'pure_sequence',
      value: 800 + highValue,
      description: 'Pure Sequence',
      cards: sorted,
    };
  }

  // Sequence (Straight)
  if (isSeq) {
    // For A-K-Q, A is high (value 14), for A-2-3, 3 is high
    let highValue = getRankValue(sorted[2].rank);
    const ranks = sorted.map(c => c.rank);
    if (ranks.includes('A') && ranks.includes('K') && ranks.includes('Q')) {
      highValue = 14; // A as high card (A-K-Q is the highest sequence)
    } else if (ranks[0] === 'A' && ranks[1] === '2' && ranks[2] === '3') {
      highValue = getRankValue('3'); // 3 is high for A-2-3
    }
    return {
      rank: 'sequence',
      value: 600 + highValue,
      description: 'Sequence',
      cards: sorted,
    };
  }

  // Color (Flush)
  if (isCol) {
    const highValue = getRankValue(sorted[2].rank);
    return {
      rank: 'color',
      value: 400 + highValue,
      description: 'Color',
      cards: sorted,
    };
  }

  // Pair
  if (hasP) {
    const pairRank = getPairRank(sorted);
    if (pairRank) {
      const pairValue = getRankValue(pairRank);
      // Get the high card that's not part of the pair
      const highCard = sorted.find(c => c.rank !== pairRank) || sorted[2];
      const kickerValue = getRankValue(highCard.rank);
      return {
        rank: 'pair',
        value: 200 + pairValue * 10 + kickerValue,
        description: `Pair of ${pairRank}s`,
        cards: sorted,
      };
    }
  }

  // High Card
  const highValue = getRankValue(sorted[2].rank);
  const secondValue = getRankValue(sorted[1].rank);
  const thirdValue = getRankValue(sorted[0].rank);
  return {
    rank: 'high_card',
    value: highValue * 100 + secondValue * 10 + thirdValue,
    description: `High Card ${sorted[2].rank}`,
    cards: sorted,
  };
}

// Compare two hands (returns 1 if hand1 wins, -1 if hand2 wins, 0 if tie)
export function compareHands(hand1: HandResult, hand2: HandResult): number {
  if (hand1.value > hand2.value) return 1;
  if (hand1.value < hand2.value) return -1;
  return 0; // Tie (very rare in Teen Patti)
}

// Calculate payout multiplier based on hand rank
export function getPayoutMultiplier(handRank: HandRank): number {
  switch (handRank) {
    case 'trail':
      return 30; // 30:1
    case 'pure_sequence':
      return 20; // 20:1
    case 'sequence':
      return 6; // 6:1
    case 'color':
      return 3; // 3:1
    case 'pair':
      return 2; // 2:1
    case 'high_card':
      return 1; // 1:1 (even money)
    default:
      return 1;
  }
}

// Calculate win amount
export function calculateWin(bet: number, handRank: HandRank): number {
  const multiplier = getPayoutMultiplier(handRank);
  return bet * multiplier;
}

