// App Navigator - Updated with Onboarding
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import OnboardingScreen from '../screens/OnboardingScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import DestinationScreen from '../screens/DestinationScreen';
import NavigationScreen from '../screens/NavigationScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { storage } from '../utils/storage';
import LoadingOverlay from '../components/LoadingOverlay';

const Stack = createStackNavigator();

export default function AppNavigator() {
    const [isLoading, setIsLoading] = useState(true);
    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

    useEffect(() => {
        checkOnboardingStatus();
    }, []);

    const checkOnboardingStatus = async () => {
        try {
            const preferences = await storage.getPreferences();
            setHasCompletedOnboarding(preferences.hasCompletedOnboarding || false);
        } catch (error) {
            console.error('Error checking onboarding status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <LoadingOverlay visible={true} message="Loading RouteGuide..." />;
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName={hasCompletedOnboarding ? 'Welcome' : 'Onboarding'}
                screenOptions={{
                    headerShown: false,
                    cardStyle: { backgroundColor: '#1a1a2e' },
                    animationEnabled: true,
                }}
            >
                <Stack.Screen
                    name="Onboarding"
                    component={OnboardingScreen}
                    options={{ title: 'Welcome' }}
                />
                <Stack.Screen
                    name="Welcome"
                    component={WelcomeScreen}
                    options={{ title: 'RouteGuide' }}
                />
                <Stack.Screen
                    name="Destination"
                    component={DestinationScreen}
                    options={{ title: 'Choose Destination' }}
                />
                <Stack.Screen
                    name="Navigation"
                    component={NavigationScreen}
                    options={{ title: 'Navigating' }}
                />
                <Stack.Screen
                    name="Settings"
                    component={SettingsScreen}
                    options={{ title: 'Settings' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
