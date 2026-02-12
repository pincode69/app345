import React from 'react';
import { Path, Svg, Circle } from 'react-native-svg';

export function StatsIcon({ color = '#9D3AFF', size = 24 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 3V21H21"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7 16L12 11L16 15L21 10"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="7" cy="16" r="2" fill={color} />
      <Circle cx="12" cy="11" r="2" fill={color} />
      <Circle cx="16" cy="15" r="2" fill={color} />
      <Circle cx="21" cy="10" r="2" fill={color} />
    </Svg>
  );
}

