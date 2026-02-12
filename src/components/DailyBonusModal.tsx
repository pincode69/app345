import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ImageBackground,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { gameStateManager } from '../data/gameState';

type BoxReward = {
  type: 'xp' | 'gems' | 'wheel_spins' | 'coins';
  value: number;
  image: any;
};

const BOX_REWARDS: BoxReward[] = [
  { type: 'xp', value: 50, image: require('../../assets/images/boxes/box-small-bonus.png') },
  { type: 'gems', value: 1, image: require('../../assets/images/boxes/box-small-bonus.png') },
  { type: 'coins', value: 500, image: require('../../assets/images/boxes/box-middle-bonus.png') },
  { type: 'gems', value: 2, image: require('../../assets/images/boxes/box-middle-bonus.png') },
  { type: 'wheel_spins', value: 1, image: require('../../assets/images/boxes/box-surprize.png') },
  { type: 'xp', value: 100, image: require('../../assets/images/boxes/box-big-bonus.png') },
  { type: 'gems', value: 3, image: require('../../assets/images/boxes/box-surprize.png') },
  { type: 'coins', value: 1000, image: require('../../assets/images/boxes/box-big-bonus.png') },
];

type DailyBonusModalProps = {
  visible: boolean;
  onClose: () => void;
  onRewardCollected: (reward: BoxReward) => void;
};

export default function DailyBonusModal({ visible, onClose, onRewardCollected }: DailyBonusModalProps) {
  const [selectedBox, setSelectedBox] = useState<number | null>(null);
  const [revealedBox, setRevealedBox] = useState<number | null>(null);
  const [reward, setReward] = useState<BoxReward | null>(null);
  const [boxes, setBoxes] = useState<BoxReward[]>([]);
  
  const modalOpacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const successOpacity = useSharedValue(0);
  const successScale = useSharedValue(0.5);
  
  // Animation values for each box
  const boxScales = [
    useSharedValue(0),
    useSharedValue(0),
    useSharedValue(0),
    useSharedValue(0),
    useSharedValue(0),
  ];
  const boxRotations = [
    useSharedValue(0),
    useSharedValue(0),
    useSharedValue(0),
    useSharedValue(0),
    useSharedValue(0),
  ];

  useEffect(() => {
    const canCollect = gameStateManager.canCollectDailyReward();
    
    if (visible) {
      // Only allow selection if daily reward can be collected
      if (!canCollect) {
        // Close modal if reward already collected
        setTimeout(() => {
          onClose();
        }, 2000);
        return;
      }

      // Shuffle rewards and select 5 random ones
      const shuffled = [...BOX_REWARDS].sort(() => Math.random() - 0.5);
      setBoxes(shuffled.slice(0, 5));
      setSelectedBox(null);
      setRevealedBox(null);
      setReward(null);
      modalOpacity.value = withTiming(1, { duration: 300 });
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      
      // Animate boxes appearing
      boxScales.forEach((boxScale, index) => {
        boxScale.value = 0;
        boxRotations[index].value = 0;
        boxScale.value = withDelay(
          index * 100,
          withSpring(1, { damping: 10, stiffness: 100 })
        );
        boxRotations[index].value = withDelay(
          index * 100,
          withSequence(
            withTiming(-8, { duration: 150, easing: Easing.out(Easing.quad) }),
            withTiming(8, { duration: 150, easing: Easing.inOut(Easing.quad) }),
            withTiming(0, { duration: 150, easing: Easing.in(Easing.quad) })
          )
        );
      });
    } else {
      // Reset state when modal closes
      setSelectedBox(null);
      setRevealedBox(null);
      setReward(null);
      modalOpacity.value = withTiming(0, { duration: 200 });
      scale.value = withTiming(0.8, { duration: 200 });
      boxScales.forEach(boxScale => {
        boxScale.value = 0;
      });
      boxRotations.forEach(boxRotation => {
        boxRotation.value = 0;
      });
      successOpacity.value = 0;
      successScale.value = 0.5;
    }
  }, [visible, onClose]);

  const handleBoxPress = (index: number) => {
    const canCollect = gameStateManager.canCollectDailyReward();
    if (selectedBox !== null || revealedBox !== null || !canCollect) return;

    setSelectedBox(index);
    const selectedReward = boxes[index];
    
    // Animate box selection
    boxScales[index].value = withSequence(
      withTiming(1.2, { duration: 150 }),
      withTiming(0.9, { duration: 100 }),
      withTiming(1.1, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );
    
    // Animate box opening
    setTimeout(() => {
      setRevealedBox(index);
      setReward(selectedReward);
      
      // Animate reveal
      boxScales[index].value = withSequence(
        withTiming(1.3, { duration: 200 }),
        withSpring(1, { damping: 8, stiffness: 100 })
      );
      
      // Animate success message
      successOpacity.value = withDelay(300, withTiming(1, { duration: 400 }));
      successScale.value = withDelay(300, withSpring(1, { damping: 10, stiffness: 100 }));
      
      // Apply reward
      if (selectedReward.type === 'xp') {
        gameStateManager.addXP(selectedReward.value);
      } else if (selectedReward.type === 'gems') {
        gameStateManager.addGems(selectedReward.value);
      } else if (selectedReward.type === 'coins') {
        gameStateManager.addCoins(selectedReward.value);
      } else if (selectedReward.type === 'wheel_spins') {
        gameStateManager.addFreeWheelSpins(selectedReward.value);
      }
      
      onRewardCollected(selectedReward);
      
      // Auto close after 3 seconds
      setTimeout(() => {
        onClose();
      }, 3000);
    }, 600);
  };

  const modalStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
    transform: [{ scale: scale.value }],
  }));

  const successStyle = useAnimatedStyle(() => ({
    opacity: successOpacity.value,
    transform: [{ scale: successScale.value }],
  }));

  // Create animated styles for all 5 boxes at the top level
  const box0Style = useAnimatedStyle(() => ({
    transform: [
      { scale: boxScales[0].value },
      { rotate: `${boxRotations[0].value}deg` },
    ],
  }));

  const box1Style = useAnimatedStyle(() => ({
    transform: [
      { scale: boxScales[1].value },
      { rotate: `${boxRotations[1].value}deg` },
    ],
  }));

  const box2Style = useAnimatedStyle(() => ({
    transform: [
      { scale: boxScales[2].value },
      { rotate: `${boxRotations[2].value}deg` },
    ],
  }));

  const box3Style = useAnimatedStyle(() => ({
    transform: [
      { scale: boxScales[3].value },
      { rotate: `${boxRotations[3].value}deg` },
    ],
  }));

  const box4Style = useAnimatedStyle(() => ({
    transform: [
      { scale: boxScales[4].value },
      { rotate: `${boxRotations[4].value}deg` },
    ],
  }));

  // Array of box styles for easy access
  const boxStyles = [box0Style, box1Style, box2Style, box3Style, box4Style];

  const getRewardText = (reward: BoxReward): string => {
    switch (reward.type) {
      case 'xp':
        return `+${reward.value} XP`;
      case 'gems':
        return `+${reward.value} ${reward.value === 1 ? 'Gem' : 'Gems'}`;
      case 'coins':
        return `+${reward.value.toLocaleString()} Coins`;
      case 'wheel_spins':
        return `+${reward.value} Free Spin${reward.value > 1 ? 's' : ''}`;
      default:
        return '';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View style={[styles.modalContent, modalStyle]}>
          <ImageBackground
            source={require('../../assets/images/bg.png')}
            style={styles.modalBackground}
            resizeMode="cover"
          >
            <View style={styles.overlay} />
            <View style={styles.content}>
              <Text style={styles.title}>Choose Your Daily Bonus!</Text>
              {gameStateManager.canCollectDailyReward() ? (
                <Text style={styles.subtitle}>Pick one box to reveal your reward</Text>
              ) : (
                <Text style={styles.subtitle}>You've already collected your daily bonus today!</Text>
              )}

              <View style={styles.boxesContainer}>
                {boxes.map((box, index) => {
                  const isSelected = selectedBox === index;
                  const isRevealed = revealedBox === index;
                  
                  return (
                    <Animated.View
                      key={index}
                      style={[styles.boxWrapper, boxStyles[index] || box0Style]}
                    >
                      <TouchableOpacity
                        style={[
                          styles.box,
                          isSelected && styles.boxSelected,
                          isRevealed && styles.boxRevealed,
                        ]}
                        onPress={() => handleBoxPress(index)}
                        disabled={selectedBox !== null}
                        activeOpacity={0.9}
                      >
                        {isRevealed && reward ? (
                          <Animated.View style={styles.rewardContainer}>
                            <Image
                              source={box.image}
                              style={styles.rewardImage}
                              resizeMode="contain"
                            />
                            <Text style={styles.rewardText}>
                              {getRewardText(reward)}
                            </Text>
                          </Animated.View>
                        ) : (
                          <Image
                            source={require('../../assets/images/boxes/box-closed.png')}
                            style={styles.boxImage}
                            resizeMode="contain"
                          />
                        )}
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })}
              </View>

              {reward && (
                <Animated.View style={[styles.successContainer, successStyle]}>
                  <Text style={styles.successText}>🎉 Congratulations!</Text>
                  <Text style={styles.successSubtext}>
                    You got {getRewardText(reward)}
                  </Text>
                </Animated.View>
              )}

              {selectedBox === null && (
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              )}
            </View>
          </ImageBackground>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalBackground: {
    width: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(10, 10, 10, 0.85)',
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontFamily: 'Pacifico',
    color: '#FCF300',
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 24,
    textAlign: 'center',
    opacity: 0.9,
  },
  boxesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  boxWrapper: {
    width: '30%',
    aspectRatio: 1,
    maxWidth: 100,
  },
  box: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#7A05E6',
    backgroundColor: 'rgba(86, 3, 163, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },
  boxSelected: {
    borderColor: '#FCF300',
    shadowColor: '#FCF300',
    transform: [{ scale: 1.1 }],
  },
  boxRevealed: {
    borderColor: '#9D3AFF',
    shadowColor: '#9D3AFF',
  },
  boxImage: {
    width: '80%',
    height: '80%',
  },
  rewardContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  rewardImage: {
    width: '70%',
    height: '60%',
    marginBottom: 4,
  },
  rewardText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FCF300',
    textAlign: 'center',
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  successContainer: {
    backgroundColor: 'rgba(86, 3, 163, 0.4)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#9D3AFF',
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  successText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FCF300',
    marginBottom: 8,
    textShadowColor: '#EE4266',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },
  successSubtext: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: 'rgba(86, 3, 163, 0.3)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderWidth: 2,
    borderColor: '#7A05E6',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#9D3AFF',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});

