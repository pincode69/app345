import * as React from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/Home';
import WheelOfFortuneScreen from './src/screens/WheelOfFortune';
import RouletteScreen from './src/screens/Roulette';
import TeenPattiScreen from './src/screens/TeenPatti';
import ShopScreen from './src/screens/Shop';
import StatisticsScreen from './src/screens/Statistics';
import { RootStackParamList } from './src/navigations/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="home"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          animationDuration: 300,
          gestureEnabled: true,
          gestureDirection: 'horizontal',
        }}
      >
        <Stack.Screen name="home" component={HomeScreen} />
        <Stack.Screen name="WheelOfFortune" component={WheelOfFortuneScreen} />
        <Stack.Screen name="Wheel" component={WheelOfFortuneScreen} />
        <Stack.Screen name="Roulette" component={RouletteScreen} />
        <Stack.Screen name="TeenPatti" component={TeenPattiScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="Stats" component={StatisticsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootNavigator;
