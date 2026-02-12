export type SectorsType = {
  sectorValue: number;
  angle: number;
};

export const ROULETTE_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13,
  36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20,
  14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

export const ROULETTE_SECTORS: SectorsType[] = [
  { sectorValue: 0, angle: 90 },
  { sectorValue: 32, angle: 80.526316 },
  { sectorValue: 15, angle: 71.052632 },
  { sectorValue: 19, angle: 61.578948 },
  { sectorValue: 4, angle: 52.105264 },
  { sectorValue: 21, angle: 42.63158 },
  { sectorValue: 2, angle: 33.157896 },
  { sectorValue: 25, angle: 23.684212 },
  { sectorValue: 17, angle: 14.210528 },
  { sectorValue: 34, angle: 4.736844 },
  { sectorValue: 6, angle: 355.26316 },
  { sectorValue: 27, angle: 345.789476 },
  { sectorValue: 13, angle: 336.315792 },
  { sectorValue: 36, angle: 326.842108 },
  { sectorValue: 11, angle: 317.368424 },
  { sectorValue: 30, angle: 307.89474 },
  { sectorValue: 8, angle: 298.421056 },
  { sectorValue: 23, angle: 288.947372 },
  { sectorValue: 10, angle: 279.473688 },
  { sectorValue: 5, angle: 270.000004 },
  { sectorValue: 24, angle: 260.52632 },
  { sectorValue: 16, angle: 251.052636 },
  { sectorValue: 33, angle: 241.578952 },
  { sectorValue: 1, angle: 232.105268 },
  { sectorValue: 20, angle: 222.631584 },
  { sectorValue: 14, angle: 213.1579 },
  { sectorValue: 31, angle: 203.684216 },
  { sectorValue: 9, angle: 194.210532 },
  { sectorValue: 22, angle: 184.736848 },
  { sectorValue: 18, angle: 175.263164 },
  { sectorValue: 29, angle: 165.78948 },
  { sectorValue: 7, angle: 156.315796 },
  { sectorValue: 28, angle: 146.842112 },
  { sectorValue: 12, angle: 137.368428 },
  { sectorValue: 35, angle: 127.894744 },
  { sectorValue: 3, angle: 118.42106 },
  { sectorValue: 26, angle: 108.947376 },
  { sectorValue: 0, angle: 99.473692 },
];
