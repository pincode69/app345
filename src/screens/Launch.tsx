import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  onFinish: () => void;
};

export default function LaunchScreen({ onFinish }: Props) {
  const handleStart = async () => {
    await AsyncStorage.setItem('wasOnLaunch', 'true');
    onFinish();
  };

  return (
    <ImageBackground
      source={require('@assets/images/bg.png')}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <SafeAreaProvider style={styles.container}>
        <SafeAreaView style={styles.safeContainer}>
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.appTitle}>NeonFun</Text>
              <Text style={styles.appSubtitle}>
                Welcome to the Neon Casino
              </Text>
            </View>

            <View style={styles.greetingCard}>
              <Text style={styles.greetingText}>
                Step into the world of virtual chips, cards, and fortune wheels.
                Collect chips, unlock new tables, and compete for the highest scores.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#5603A3', '#FCF300', '#9D3AFF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.startButtonText}>Start</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(10, 10, 10, 0.7)',
  },
  bg: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  safeContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  appTitle: {
    fontFamily: 'Pacifico',
    fontSize: 48,
    color: '#FFF',
    textAlign: 'center',
    textShadowColor: '#9D3AFF',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 12,
    letterSpacing: 2,
  },
  appSubtitle: {
    fontSize: 20,
    color: '#FCF300',
    marginTop: 12,
    fontFamily: 'SUSE',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  greetingCard: {
    backgroundColor: 'rgba(86, 3, 163, 0.6)',
    borderRadius: 20,
    padding: 26,
    borderWidth: 2,
    borderColor: '#7A05E6',
    shadowColor: '#8B2FE8',
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    elevation: 10,
    marginBottom: 40,
  },
  greetingText: {
    fontSize: 16,
    fontFamily: 'SUSE',
    color: '#FFFFFF',
    lineHeight: 24,
    textAlign: 'center',
    letterSpacing: 0.3,
    opacity: 0.9,
  },
  startButton: {
    borderRadius: 40,
    borderColor: '#8B2FE8',
    borderWidth: 2,
    shadowColor: '#9D3AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
    overflow: 'hidden',
  },
  startButtonText: {
    paddingVertical: 4,
    paddingHorizontal: 44,
    fontSize: 32,
    fontFamily: 'Pacifico',
    color: '#8B2FE8',
    textShadowColor: '#FCF300',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    letterSpacing: 1,
  },
});
