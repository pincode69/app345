import { WheelSector, WheelSpin } from "../data/types";

export const WHEEL_SECTORS: WheelSector[] = [
  {
    id: 1,
    label: '500',
    value: 500,
    probability: 0.0090,
    angle: { from: 0, to: 45 }
  },
  {
    id: 2,
    label: '250',
    value: 250,
    probability: 0.0181,
    angle: { from: 45, to: 90 }
  },
  {
    id: 3,
    label: '10',
    value: 10,
    probability: 0.4520,
    angle: { from: 90, to: 135 }
  },
  {
    id: 4,
    label: '100',
    value: 100,
    probability: 0.0452,
    angle: { from: 135, to: 180 }
  },
  {
    id: 5,
    label: '250',
    value: 250,
    probability: 0.0181,
    angle: { from: 180, to: 225 }
  },
  {
    id: 6,
    label: '50',
    value: 1500,
    probability: 0.0030,
    angle: { from: 225, to: 270 }
  },
  {
    id: 7,
    label: 'Jackpot',
    value: 2000,
    probability: 0.0023,
    angle: { from: 270, to: 315 }
  },
  {
    id: 8,
    label: '10',
    value: 10,
    probability: 0.4520,
    angle: { from: 315, to: 360 }
  },
];

export function spinWheel(sectors: WheelSector[] = WHEEL_SECTORS): WheelSector {
  const random = Math.random();
  let cumulative = 0;

  for (const sector of sectors) {
    cumulative += sector.probability;
    if (random <= cumulative) {
      return sector;
    }
  }

  return sectors[sectors.length - 1];
}

export function calculateRotation(sectorIndex: number, totalSectors: number, spins: number = 5): number {
  const sectorAngle = 360 / totalSectors;
  const targetAngle = sectorIndex * sectorAngle;
  const fullRotations = spins * 360;

  const randomOffset = (Math.random() - 0.5) * 20;
  return fullRotations + targetAngle + randomOffset;
}

export function createWheelSpin(sector: WheelSector): WheelSpin {
  return {
    sectorId: sector.id,
    reward: sector.value,
    timestamp: new Date(),
  };
}

export function canSpinFree(lastSpinTime?: Date, cooldownHours: number = 4): boolean {
  if (!lastSpinTime) return true;
  
  const now = new Date();
  const timeDiff = now.getTime() - lastSpinTime.getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  
  return hoursDiff >= cooldownHours;
}

export function getTimeUntilNextSpin(lastSpinTime?: Date, cooldownHours: number = 4): number {
  if (!lastSpinTime) return 0;
  
  const now = new Date();
  const timeDiff = now.getTime() - lastSpinTime.getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  
  if (hoursDiff >= cooldownHours) return 0;
  
  const remainingHours = cooldownHours - hoursDiff;
  return Math.ceil(remainingHours * 60 * 60 * 1000);
}

