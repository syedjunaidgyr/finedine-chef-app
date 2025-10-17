/**
 * Chef Inventory App
 * React Native CLI App for D&D Chefs
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, useColorScheme, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/constants';

// Import Font Awesome configuration to prevent Chinese character issues
import './src/config/fontAwesome';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    // The immersive mode is now handled natively in MainActivity.kt
    // No additional JavaScript configuration needed
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar 
          barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
          backgroundColor="transparent"
          translucent={true}
        />
        <AppProvider>
          <AppNavigator />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
