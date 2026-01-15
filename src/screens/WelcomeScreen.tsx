// Welcome Screen Component
import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, AccessibilityInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography, touchTargets, borderRadius } from '../theme/colors';
import { audioEngine } from '../services/AudioEngine';
import Button from '../components/Button';

interface WelcomeScreenProps {
    navigation: any;
}

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
    React.useEffect(() => {
        // Announce screen to screen reader
        AccessibilityInfo.announceForAccessibility('Welcome to RouteGuide. Your audio-first navigation companion.');
    }, []);

    const handleStartNavigation = () => {
        audioEngine.speak('Opening destination screen', 1);
        navigation.navigate('Destination');
    };

    const handleSettings = () => {
        audioEngine.speak('Opening settings', 1);
        navigation.navigate('Settings');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <LinearGradient
                colors={[colors.bgPrimary, colors.bgSecondary]}
                style={styles.gradient}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.appIcon}>🧭</Text>
                        <Text style={styles.appTitle}>RouteGuide</Text>
                        <Text style={styles.subtitle}>Accessible Navigation</Text>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        <Button
                            title="Start Navigation"
                            onPress={handleStartNavigation}
                            variant="primary"
                            size="large"
                            icon="🧭"
                            accessibilityLabel="Start Navigation"
                            accessibilityHint="Opens destination input screen"
                            style={styles.actionButton}
                        />

                        <Button
                            title="Settings"
                            onPress={handleSettings}
                            variant="secondary"
                            size="large"
                            icon="⚙️"
                            accessibilityLabel="Settings"
                            accessibilityHint="Opens app settings"
                            style={styles.actionButton}
                        />
                    </View>

                    {/* Welcome Message */}
                    <View style={styles.welcomeCard}>
                        <Text style={styles.welcomeTitle}>Welcome to RouteGuide</Text>
                        <Text style={styles.welcomeText}>
                            Your audio-first navigation companion for safe, independent mobility.
                        </Text>
                    </View>

                    {/* Features */}
                    <View style={styles.featuresContainer}>
                        <View style={styles.featureCard}>
                            <Text style={styles.featureIcon}>🔊</Text>
                            <View style={styles.featureContent}>
                                <Text style={styles.featureTitle}>Voice-Guided Navigation</Text>
                                <Text style={styles.featureDescription}>
                                    Step-by-step audio instructions without looking at your screen
                                </Text>
                            </View>
                        </View>

                        <View style={styles.featureCard}>
                            <Text style={styles.featureIcon}>⚠️</Text>
                            <View style={styles.featureContent}>
                                <Text style={styles.featureTitle}>Real-Time Hazard Alerts</Text>
                                <Text style={styles.featureDescription}>
                                    Warns about steps, obstacles, and approaching vehicles
                                </Text>
                            </View>
                        </View>

                        <View style={styles.featureCard}>
                            <Text style={styles.featureIcon}>🎯</Text>
                            <View style={styles.featureContent}>
                                <Text style={styles.featureTitle}>Hands-Free Operation</Text>
                                <Text style={styles.featureDescription}>
                                    Voice commands for complete accessibility
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Disclaimer */}
                    <View style={styles.disclaimerCard}>
                        <Text style={styles.disclaimerText}>
                            ⚠️ RouteGuide is designed to assist with navigation. Always remain aware of your surroundings and use caution when walking.
                        </Text>
                    </View>
                </ScrollView>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bgPrimary,
    },
    gradient: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing.xl,
        marginTop: spacing.lg,
    },
    appIcon: {
        fontSize: 64,
        marginBottom: spacing.sm,
    },
    appTitle: {
        fontSize: typography.fontSizeXLarge + 8,
        fontWeight: 'bold',
        color: colors.primaryLight,
        marginBottom: spacing.xs,
    },
    subtitle: {
        fontSize: typography.fontSizeLarge,
        color: colors.textSecondary,
    },
    welcomeCard: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        marginBottom: spacing.xl,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    welcomeTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: 'bold',
        color: colors.primaryLight,
        marginBottom: spacing.md,
    },
    welcomeText: {
        fontSize: typography.fontSizeBase,
        color: colors.textSecondary,
        lineHeight: typography.fontSizeBase * typography.lineHeightBase,
    },
    featuresContainer: {
        marginBottom: spacing.xl,
    },
    featureCard: {
        flexDirection: 'row',
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
    },
    featureIcon: {
        fontSize: 40,
        marginRight: spacing.md,
    },
    featureContent: {
        flex: 1,
    },
    featureTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    featureDescription: {
        fontSize: typography.fontSizeSmall,
        color: colors.textMuted,
        lineHeight: typography.fontSizeSmall * typography.lineHeightBase,
    },
    buttonContainer: {
        marginBottom: spacing.xl,
        gap: spacing.md,
    },
    actionButton: {
        width: '100%',
    },
    disclaimerCard: {
        backgroundColor: colors.bgTertiary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: colors.warning,
    },
    disclaimerText: {
        fontSize: typography.fontSizeSmall,
        color: colors.textMuted,
        lineHeight: typography.fontSizeSmall * typography.lineHeightBase,
    },
});
