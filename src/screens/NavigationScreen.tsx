// Navigation Screen Component - Updated with Context and Camera
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, touchTargets, borderRadius } from '../theme/colors';
import { audioEngine } from '../services/AudioEngine';
import { sensorFusion } from '../services/SensorFusion';
import { useNavigation as useNav } from '../context/NavigationContext';
import { useApp } from '../context/AppContext';
import HazardDetector from '../components/HazardDetector';

interface NavigationScreenProps {
    navigation: any;
    route: any;
}

export default function NavigationScreen({ navigation, route }: NavigationScreenProps) {
    const { destination } = route.params || { destination: 'Demo Destination' };
    const { state: navState, updateNavigationStatus, repeatInstruction, stopNavigation } = useNav();
    const { state: appState } = useApp();
    const updateInterval = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Update UI every second
        updateInterval.current = setInterval(() => {
            updateNavigationStatus();
        }, 1000);

        return () => {
            if (updateInterval.current) {
                clearInterval(updateInterval.current);
            }
        };
    }, []);

    const handleEmergencyStop = () => {
        if (appState.preferences.hapticFeedback) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
        audioEngine.speak('Emergency stop activated', 3, true);

        Alert.alert(
            'Emergency Stop',
            'Navigation has been stopped. Are you safe?',
            [
                { text: 'Resume', onPress: () => audioEngine.speak('Resuming navigation', 2) },
                { text: 'End Navigation', onPress: handleEndNavigation, style: 'destructive' },
            ]
        );
    };

    const handleRepeatInstruction = () => {
        if (appState.preferences.hapticFeedback) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        repeatInstruction();
    };

    const handleEndNavigation = () => {
        stopNavigation();
        navigation.navigate('Welcome');
    };

    const speed = sensorFusion.getStatus().speed.toFixed(1);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Camera Hazard Detector */}
                <HazardDetector isActive={navState.isNavigating} />

                {/* Status Bar */}
                <View style={styles.statusBar}>
                    <View style={styles.statusItem}>
                        <Text style={styles.statusLabel}>Distance</Text>
                        <Text style={styles.statusValue}>{Math.round(navState.remainingDistance)}m</Text>
                    </View>
                    <View style={styles.statusItem}>
                        <Text style={styles.statusLabel}>ETA</Text>
                        <Text style={styles.statusValue}>{navState.eta}</Text>
                    </View>
                    <View style={styles.statusItem}>
                        <Text style={styles.statusLabel}>Speed</Text>
                        <Text style={styles.statusValue}>{speed} m/s</Text>
                    </View>
                </View>

                {/* Current Instruction */}
                <View style={styles.instructionCard}>
                    <Text style={styles.instructionText}>
                        {navState.currentInstruction || 'Continue on route'}
                    </Text>
                </View>

                {/* Hazard Alerts */}
                {navState.activeHazards.length > 0 && (
                    <View style={styles.hazardAlertsContainer}>
                        <Text style={styles.hazardAlertsTitle}>⚠️ Active Hazards</Text>
                        {navState.activeHazards.map(hazard => (
                            <View
                                key={hazard.detectedAt}
                                style={styles.hazardAlert}
                            >
                                <Text style={styles.hazardAlertText}>
                                    {hazard.type.replace(/_/g, ' ')} - {Math.round(hazard.distance)}m
                                </Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Destination Info */}
                <View style={styles.destinationCard}>
                    <Text style={styles.destinationLabel}>Navigating to:</Text>
                    <Text style={styles.destinationText}>{navState.destinationName || destination}</Text>
                </View>

                {/* Control Buttons */}
                <View style={styles.controlButtons}>
                    <TouchableOpacity
                        style={styles.emergencyButton}
                        onPress={handleEmergencyStop}
                        accessible={true}
                        accessibilityLabel="Emergency stop"
                        accessibilityHint="Immediately stop navigation"
                        accessibilityRole="button"
                    >
                        <Text style={styles.buttonIcon}>🛑</Text>
                        <Text style={styles.buttonText}>Emergency Stop</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.repeatButton}
                        onPress={handleRepeatInstruction}
                        accessible={true}
                        accessibilityLabel="Repeat instruction"
                        accessibilityHint="Hear the current navigation instruction again"
                        accessibilityRole="button"
                    >
                        <Text style={styles.buttonIcon}>🔁</Text>
                        <Text style={styles.buttonText}>Repeat Instruction</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.endButton}
                        onPress={handleEndNavigation}
                        accessible={true}
                        accessibilityLabel="End navigation"
                        accessibilityHint="Stop navigation and return to home"
                        accessibilityRole="button"
                    >
                        <Text style={styles.buttonText}>End Navigation</Text>
                    </TouchableOpacity>
                </View>

                {/* Safety Reminder */}
                <View style={styles.safetyCard}>
                    <Text style={styles.safetyText}>
                        🚶 Stay alert and aware of your surroundings at all times. RouteGuide is a navigation aid, not a replacement for your own awareness.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bgPrimary,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    statusBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    statusItem: {
        flex: 1,
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginHorizontal: spacing.xs,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
    },
    statusLabel: {
        fontSize: typography.fontSizeSmall,
        color: colors.textMuted,
        marginBottom: spacing.xs,
    },
    statusValue: {
        fontSize: typography.fontSizeLarge,
        fontWeight: 'bold',
        color: colors.primaryLight,
    },
    instructionCard: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        marginBottom: spacing.lg,
        borderWidth: 3,
        borderColor: colors.primaryLight,
    },
    instructionText: {
        fontSize: typography.fontSizeXLarge,
        fontWeight: '600',
        color: '#ffffff',
        textAlign: 'center',
        lineHeight: typography.fontSizeXLarge * typography.lineHeightTight,
    },
    hazardAlertsContainer: {
        marginBottom: spacing.lg,
    },
    hazardAlertsTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.warning,
        marginBottom: spacing.sm,
    },
    hazardAlert: {
        backgroundColor: colors.warning,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderLeftWidth: 4,
        borderLeftColor: colors.danger,
    },
    hazardAlertText: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.bgPrimary,
    },
    destinationCard: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        marginBottom: spacing.xl,
        borderWidth: 2,
        borderColor: colors.border,
    },
    destinationLabel: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
        marginBottom: spacing.xs,
    },
    destinationText: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    controlButtons: {
        marginBottom: spacing.lg,
    },
    emergencyButton: {
        backgroundColor: colors.danger,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        alignItems: 'center',
        marginBottom: spacing.md,
        minHeight: touchTargets.large,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    repeatButton: {
        backgroundColor: colors.secondary,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        alignItems: 'center',
        marginBottom: spacing.md,
        minHeight: touchTargets.large,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    endButton: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        alignItems: 'center',
        minHeight: touchTargets.large,
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.border,
    },
    buttonIcon: {
        fontSize: 24,
        marginRight: spacing.sm,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
    },
    safetyCard: {
        backgroundColor: colors.bgTertiary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: colors.warning,
    },
    safetyText: {
        fontSize: typography.fontSizeSmall,
        color: colors.textMuted,
        lineHeight: typography.fontSizeSmall * typography.lineHeightBase,
    },
});
