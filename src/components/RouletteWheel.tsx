import React, { forwardRef, useImperativeHandle, useState } from "react";
import { View, StyleSheet, Text } from "react-native";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";

import { RouletteBall } from "./icons/roulette/RouletteBall";

import { RouletteNumber } from "../data/types";
import { RouletteSectors } from "./icons/roulette/RouletteSectors";
import { RouletteHandle } from "./icons/roulette/RouletteHandle";
import { RouletteBack } from "./icons/roulette/RouletteBack";
import { ROULETTE_SECTORS } from "../data/rouletteData";
import { getNumberColor } from "../gameLogic/roulette";

const WHEEL_SIZE = 255;

interface RouletteWheelProps {
  onResult?: (sector: RouletteNumber) => void;
}

export interface RouletteWheelRef {
  spin: (targetNumber?: RouletteNumber) => void;
}

const RouletteWheel = forwardRef<RouletteWheelRef, RouletteWheelProps>(
({ onResult }, ref) => {

  const wheelRotation = useSharedValue(0);
  const ballRotation = useSharedValue(90);
  const overlayOpacity = useSharedValue(0);

  const [winningNumber, setWinningNumber] =
    useState<RouletteNumber | null>(null);
  const [showOverlay, setShowOverlay] = useState(false);

  const spin = (targetNumber?: RouletteNumber) => {
    setWinningNumber(null);
    setShowOverlay(false);
    overlayOpacity.value = 0;

    const wheelStart = wheelRotation.value;
    const ballStart = ballRotation.value;
    const randomAngle = Math.random() * 360;

    let targetSector;

    if (targetNumber !== undefined) {
      targetSector = ROULETTE_SECTORS.find(s => s.sectorValue === targetNumber);
    } else {
      targetSector =
        ROULETTE_SECTORS[Math.floor(Math.random() * ROULETTE_SECTORS.length)];
    }

    if (!targetSector) return;

    const sectorAngle = targetSector.angle;

    const wheelFastEnd = wheelStart + 360 * 5;
    const wheelFinal = wheelFastEnd + randomAngle + 360 * 2;

    wheelRotation.value = withSequence(
      withTiming(wheelFastEnd, {
        duration: 2500,
        easing: Easing.linear,
      }),

      withTiming(wheelFinal, {
        duration: 1000,
        easing: Easing.linear,
      })
    );

    const ballFastEnd = ballStart - 360;
    const ballFinal = ballFastEnd - sectorAngle + randomAngle + 360;

    ballRotation.value = withSequence(
      withTiming(ballFastEnd, {
        duration: 2500,
        easing: Easing.linear,
      }),
      withTiming(ballFinal, {
        duration: 1000,
        easing: Easing.linear,
      })
    );

    setTimeout(() => {
      const winningNum = targetSector!.sectorValue as RouletteNumber;
      setWinningNumber(winningNum);
      if (onResult) onResult(winningNum);
      
      setTimeout(() => {
        setShowOverlay(true);
        overlayOpacity.value = withTiming(1, { duration: 300 });
        
        wheelRotation.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) });
        ballRotation.value = withTiming(90, { duration: 500, easing: Easing.out(Easing.quad) });
      }, 2000);
    }, 3500);
  };

  useImperativeHandle(ref, () => ({
    spin,
  }));

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${wheelRotation.value}deg` }],
  }));

  const handleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(wheelRotation.value / 4)}deg` }],
  }));

  const ballStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ballRotation.value}deg` }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.wheelContainer}>
        <RouletteBack />
        <Animated.View style={[styles.wheel, wheelStyle]}>
          <RouletteSectors />
        </Animated.View>

        <Animated.View style={[styles.wheel, handleStyle]}>
          <RouletteHandle />
        </Animated.View>

        <Animated.View style={[styles.ballContainer, ballStyle]}>
          <RouletteBall />
        </Animated.View>

        {showOverlay && winningNumber !== null && (
          <Animated.View style={[styles.overlay, overlayStyle]}>
            <Text
              style={[
                styles.winningNumberText,
                {
                  backgroundColor:
                    getNumberColor(winningNumber) === "red"
                      ? "rgba(255,0,0,0.9)"
                      : getNumberColor(winningNumber) === "black"
                      ? "rgba(0,0,0,0.9)"
                      : "rgba(0,255,0,0.9)",
                  color:
                    getNumberColor(winningNumber) === "green" ? "#0F0" : "#FFF",
                },
              ]}
            >
              {winningNumber}
            </Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  wheelContainer: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    position: "absolute",
  },
  ballContainer: {
    position: "absolute",
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
  },
  overlay: {
    position: "absolute",
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderRadius: WHEEL_SIZE / 2,
  },
  winningNumberText: {
    fontSize: 48,
    fontWeight: "bold",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    minWidth: 100,
    textAlign: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default RouletteWheel;
