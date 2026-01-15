import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AppProvider } from './src/context/AppContext';
import { NavigationProvider } from './src/context/NavigationContext';
import { audioEngine } from './src/services/AudioEngine';
import { sensorFusion } from './src/services/SensorFusion';
import { navigationEngine } from './src/services/NavigationEngine';
import { colors, typography } from './src/theme/colors';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      console.log('Initializing RouteGuide...');

      // Initialize core services
      await audioEngine.init();
      console.log('✓ Audio engine initialized');

      await sensorFusion.init();
      console.log('✓ Sensor fusion initialized');

      const locationGranted = await navigationEngine.init();
      if (locationGranted) {
        console.log('✓ Navigation engine initialized');
      } else {
        console.warn('⚠ Location permission not granted');
      }

      setIsReady(true);

      // Welcome announcement
      setTimeout(() => {
        audioEngine.announceSystem('APP_READY');
      }, 1000);

      console.log('✓ RouteGuide initialized successfully');
    } catch (error) {
      console.error('Initialization error:', error);
      setInitError(error instanceof Error ? error.message : 'Unknown error');
      setIsReady(true); // Still show app even if some services fail
    }
  };

  if (!isReady) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <Text style={styles.appIcon}>🧭</Text>
          <Text style={styles.loadingTitle}>RouteGuide</Text>
          <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
          <Text style={styles.loadingText}>Initializing services...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaProvider>
          <AppProvider>
            <NavigationProvider>
              {initError && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>⚠️ {initError}</Text>
                </View>
              )}
              <AppNavigator />
            </NavigationProvider>
          </AppProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  appIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: typography.fontSizeXLarge,
    fontWeight: 'bold',
    color: colors.primaryLight,
    marginBottom: 32,
  },
  spinner: {
    marginBottom: 16,
  },
  loadingText: {
    fontSize: typography.fontSizeLarge,
    color: colors.textSecondary,
  },
  errorBanner: {
    backgroundColor: colors.danger,
    padding: 12,
    alignItems: 'center',
  },
  errorText: {
    color: '#ffffff',
    fontSize: typography.fontSizeBase,
    fontWeight: '600',
  },
});
