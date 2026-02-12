import { RouletteNumber, RouletteBet, RouletteSpin, BetType } from '../data/types';

// European Roulette: 0-36 (37 numbers total)
const ROULETTE_NUMBERS: RouletteNumber[] = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5,
  24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const RED_NUMBERS: RouletteNumber[] = [
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36
];

const BLACK_NUMBERS: RouletteNumber[] = [
  2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35
];

// Calculate payout multiplier for bet type
export function getBetPayout(betType: BetType, number?: RouletteNumber): number {
  switch (betType) {
    case 'number':
      return 36; // Single number: 35:1 + stake
    case 'red':
    case 'black':
    case 'even':
    case 'odd':
    case 'low': // 1-18
    case 'high': // 19-36
      return 2; // 1:1 + stake
    case 'dozen1': // 1-12
    case 'dozen2': // 13-24
    case 'dozen3': // 25-36
    case 'column1':
    case 'column2':
    case 'column3':
      return 3; // 2:1 + stake
    default:
      return 1;
  }
}

// Check if a bet wins
export function checkBetWin(
  bet: RouletteBet,
  winningNumber: RouletteNumber
): boolean {
  if (winningNumber === 0) {
    // Only number bets on 0 win
    return bet.type === 'number' && bet.number === 0;
  }

  switch (bet.type) {
    case 'number':
      return bet.number === winningNumber;
    case 'red':
      return RED_NUMBERS.includes(winningNumber);
    case 'black':
      return BLACK_NUMBERS.includes(winningNumber);
    case 'even':
      return winningNumber !== 0 && winningNumber % 2 === 0;
    case 'odd':
      return winningNumber % 2 === 1;
    case 'low':
      return winningNumber >= 1 && winningNumber <= 18;
    case 'high':
      return winningNumber >= 19 && winningNumber <= 36;
    case 'dozen1':
      return winningNumber >= 1 && winningNumber <= 12;
    case 'dozen2':
      return winningNumber >= 13 && winningNumber <= 24;
    case 'dozen3':
      return winningNumber >= 25 && winningNumber <= 36;
    case 'column1':
      // Column 1: 1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34
      return [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34].includes(winningNumber);
    case 'column2':
      // Column 2: 2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35
      return [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35].includes(winningNumber);
    case 'column3':
      // Column 3: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36
      return [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36].includes(winningNumber);
    default:
      return false;
  }
}

// Spin the roulette wheel (random number)
export function spinRoulette(): RouletteNumber {
  const randomIndex = Math.floor(Math.random() * ROULETTE_NUMBERS.length);
  return ROULETTE_NUMBERS[randomIndex];
}

// Calculate total win for all bets
export function calculateRouletteWin(
  bets: RouletteBet[],
  winningNumber: RouletteNumber
): number {
  let totalWin = 0;
  
  bets.forEach(bet => {
    if (checkBetWin(bet, winningNumber)) {
      // Payout includes the bet amount + winnings
      totalWin += bet.amount * bet.payout;
    }
  });

  return totalWin;
}

// Create a new bet
export function createBet(
  type: BetType,
  amount: number,
  number?: RouletteNumber
): RouletteBet {
  return {
    id: `${Date.now()}-${Math.random()}`,
    type,
    number,
    amount,
    payout: getBetPayout(type, number),
  };
}

// Get color for a number (for display)
export function getNumberColor(number: RouletteNumber): 'red' | 'black' | 'green' {
  if (number === 0) return 'green';
  return RED_NUMBERS.includes(number) ? 'red' : 'black';
}

