// Settings Screen Component - Updated with Context
import React, { useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Switch, AccessibilityInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { colors, spacing, typography, touchTargets, borderRadius } from '../theme/colors';
import { audioEngine } from '../services/AudioEngine';
import { useApp } from '../context/AppContext';

interface SettingsScreenProps {
    navigation: any;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
    const { state, updatePreference } = useApp();
    const preferences = state.preferences;

    useEffect(() => {
        AccessibilityInfo.announceForAccessibility('Settings screen. Adjust voice, alert, and accessibility settings.');
    }, []);

    const handleVoiceSpeedChange = (value: number) => {
        updatePreference({ voiceSpeed: value });
        audioEngine.updateSettings({ rate: value });
    };

    const handleVoiceSpeedComplete = () => {
        audioEngine.speak(`Voice speed set to ${preferences.voiceSpeed.toFixed(1)}`, 1);
    };

    const handleVolumeChange = (value: number) => {
        updatePreference({ voiceVolume: value });
        audioEngine.updateSettings({ volume: value });
    };

    const handleVolumeComplete = () => {
        audioEngine.speak(`Volume set to ${Math.round(preferences.voiceVolume * 100)} percent`, 1);
    };

    const handleAlertDistanceChange = (distance: number) => {
        updatePreference({ alertDistance: distance });
        audioEngine.speak(`Alert distance set to ${distance} meters`, 1);
    };

    const handleHapticToggle = (value: boolean) => {
        updatePreference({ hapticFeedback: value });
        audioEngine.speak(value ? 'Haptic feedback enabled' : 'Haptic feedback disabled', 1);
    };

    const handleCameraToggle = (value: boolean) => {
        updatePreference({ cameraDetection: value });
        audioEngine.speak(value ? 'Camera detection enabled' : 'Camera detection disabled', 1);
    };

    const handleHighContrastToggle = (value: boolean) => {
        updatePreference({ highContrast: value });
        audioEngine.speak(value ? 'High contrast mode enabled' : 'High contrast mode disabled', 1);
    };

    const handleFontSizeChange = (size: 'normal' | 'large' | 'extra-large') => {
        updatePreference({ fontSize: size });
        audioEngine.speak(`Font size set to ${size}`, 1);
    };

    const handleTestAudio = () => {
        audioEngine.test();
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                        accessible={true}
                        accessibilityLabel="Go back"
                        accessibilityRole="button"
                    >
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Settings</Text>
                </View>

                {/* Voice Settings */}
                <View style={styles.settingsGroup}>
                    <Text style={styles.groupTitle}>Voice Settings</Text>

                    <View style={styles.settingItem}>
                        <View style={styles.settingHeader}>
                            <Text style={styles.settingLabel}>Speech Speed</Text>
                            <Text style={styles.settingValue}>{preferences.voiceSpeed.toFixed(1)}x</Text>
                        </View>
                        <Slider
                            style={styles.slider}
                            minimumValue={0.5}
                            maximumValue={2.0}
                            step={0.1}
                            value={preferences.voiceSpeed}
                            onValueChange={handleVoiceSpeedChange}
                            onSlidingComplete={handleVoiceSpeedComplete}
                            minimumTrackTintColor={colors.primary}
                            maximumTrackTintColor={colors.bgTertiary}
                            thumbTintColor={colors.primaryLight}
                        />
                    </View>

                    <View style={styles.settingItem}>
                        <View style={styles.settingHeader}>
                            <Text style={styles.settingLabel}>Volume</Text>
                            <Text style={styles.settingValue}>{Math.round(preferences.voiceVolume * 100)}%</Text>
                        </View>
                        <Slider
                            style={styles.slider}
                            minimumValue={0}
                            maximumValue={1}
                            step={0.1}
                            value={preferences.voiceVolume}
                            onValueChange={handleVolumeChange}
                            onSlidingComplete={handleVolumeComplete}
                            minimumTrackTintColor={colors.primary}
                            maximumTrackTintColor={colors.bgTertiary}
                            thumbTintColor={colors.primaryLight}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.testButton}
                        onPress={handleTestAudio}
                        accessible={true}
                        accessibilityLabel="Test audio"
                        accessibilityRole="button"
                    >
                        <Text style={styles.testButtonText}>🔊 Test Audio</Text>
                    </TouchableOpacity>
                </View>

                {/* Alert Settings */}
                <View style={styles.settingsGroup}>
                    <Text style={styles.groupTitle}>Alert Settings</Text>

                    <View style={styles.settingItem}>
                        <Text style={styles.settingLabel}>Alert Distance</Text>
                        <View style={styles.buttonGroup}>
                            {[3, 5, 10].map(distance => (
                                <TouchableOpacity
                                    key={distance}
                                    style={[
                                        styles.optionButton,
                                        preferences.alertDistance === distance && styles.optionButtonActive
                                    ]}
                                    onPress={() => handleAlertDistanceChange(distance)}
                                    accessible={true}
                                    accessibilityLabel={`${distance} meters`}
                                    accessibilityRole="button"
                                >
                                    <Text style={[
                                        styles.optionButtonText,
                                        preferences.alertDistance === distance && styles.optionButtonTextActive
                                    ]}>
                                        {distance}m
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.settingItem}>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingLabel}>Haptic Feedback</Text>
                            <Switch
                                value={preferences.hapticFeedback}
                                onValueChange={handleHapticToggle}
                                trackColor={{ false: colors.bgTertiary, true: colors.primary }}
                                thumbColor={preferences.hapticFeedback ? colors.primaryLight : colors.textMuted}
                            />
                        </View>
                    </View>

                    <View style={styles.settingItem}>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingLabel}>Camera Detection</Text>
                            <Switch
                                value={preferences.cameraDetection}
                                onValueChange={handleCameraToggle}
                                trackColor={{ false: colors.bgTertiary, true: colors.primary }}
                                thumbColor={preferences.cameraDetection ? colors.primaryLight : colors.textMuted}
                            />
                        </View>
                    </View>
                </View>

                {/* Accessibility Settings */}
                <View style={styles.settingsGroup}>
                    <Text style={styles.groupTitle}>Accessibility</Text>

                    <View style={styles.settingItem}>
                        <View style={styles.settingRow}>
                            <Text style={styles.settingLabel}>High Contrast Mode</Text>
                            <Switch
                                value={preferences.highContrast}
                                onValueChange={handleHighContrastToggle}
                                trackColor={{ false: colors.bgTertiary, true: colors.primary }}
                                thumbColor={preferences.highContrast ? colors.primaryLight : colors.textMuted}
                            />
                        </View>
                    </View>

                    <View style={styles.settingItem}>
                        <Text style={styles.settingLabel}>Font Size</Text>
                        <View style={styles.buttonGroup}>
                            {(['normal', 'large', 'extra-large'] as const).map(size => (
                                <TouchableOpacity
                                    key={size}
                                    style={[
                                        styles.optionButton,
                                        preferences.fontSize === size && styles.optionButtonActive
                                    ]}
                                    onPress={() => handleFontSizeChange(size)}
                                    accessible={true}
                                    accessibilityLabel={size}
                                    accessibilityRole="button"
                                >
                                    <Text style={[
                                        styles.optionButtonText,
                                        preferences.fontSize === size && styles.optionButtonTextActive
                                    ]}>
                                        {size === 'extra-large' ? 'XL' : size.charAt(0).toUpperCase()}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                {/* Permissions Status */}
                <View style={styles.settingsGroup}>
                    <Text style={styles.groupTitle}>Permissions</Text>

                    <View style={styles.permissionItem}>
                        <Text style={styles.permissionLabel}>📍 Location</Text>
                        <Text style={[styles.permissionStatus, state.hasLocationPermission && styles.permissionGranted]}>
                            {state.hasLocationPermission ? 'Granted' : 'Not Granted'}
                        </Text>
                    </View>

                    <View style={styles.permissionItem}>
                        <Text style={styles.permissionLabel}>📷 Camera</Text>
                        <Text style={[styles.permissionStatus, state.hasCameraPermission && styles.permissionGranted]}>
                            {state.hasCameraPermission ? 'Granted' : 'Not Granted'}
                        </Text>
                    </View>
                </View>

                {/* About */}
                <View style={styles.aboutCard}>
                    <Text style={styles.aboutTitle}>About RouteGuide</Text>
                    <Text style={styles.aboutText}>
                        Version 1.0.0{'\n'}
                        Audio-first accessible navigation for independent mobility.
                        {'\n\n'}
                        Using Context API for state management.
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
    header: {
        marginBottom: spacing.xl,
    },
    backButton: {
        marginBottom: spacing.md,
        minHeight: touchTargets.min,
        justifyContent: 'center',
    },
    backButtonText: {
        fontSize: typography.fontSizeLarge,
        color: colors.primary,
        fontWeight: '600',
    },
    title: {
        fontSize: typography.fontSizeXLarge,
        fontWeight: 'bold',
        color: colors.primaryLight,
    },
    settingsGroup: {
        marginBottom: spacing.xl,
    },
    groupTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.primaryLight,
        marginBottom: spacing.md,
        paddingBottom: spacing.sm,
        borderBottomWidth: 2,
        borderBottomColor: colors.border,
    },
    settingItem: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 2,
        borderColor: colors.border,
    },
    settingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    settingLabel: {
        fontSize: typography.fontSizeLarge,
        color: colors.textPrimary,
        flex: 1,
    },
    settingValue: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.primaryLight,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    buttonGroup: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginTop: spacing.sm,
    },
    optionButton: {
        flex: 1,
        backgroundColor: colors.bgTertiary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.border,
        minHeight: touchTargets.min,
        justifyContent: 'center',
    },
    optionButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primaryLight,
    },
    optionButtonText: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
        fontWeight: '600',
    },
    optionButtonTextActive: {
        color: '#ffffff',
    },
    testButton: {
        backgroundColor: colors.secondary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        alignItems: 'center',
        marginTop: spacing.sm,
        minHeight: touchTargets.min,
        justifyContent: 'center',
    },
    testButtonText: {
        fontSize: typography.fontSizeLarge,
        color: '#ffffff',
        fontWeight: '600',
    },
    permissionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderWidth: 2,
        borderColor: colors.border,
    },
    permissionLabel: {
        fontSize: typography.fontSizeBase,
        color: colors.textPrimary,
    },
    permissionStatus: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
        fontWeight: '600',
    },
    permissionGranted: {
        color: colors.success,
    },
    aboutCard: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: colors.border,
    },
    aboutTitle: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.primaryLight,
        marginBottom: spacing.sm,
    },
    aboutText: {
        fontSize: typography.fontSizeBase,
        color: colors.textSecondary,
        lineHeight: typography.fontSizeBase * typography.lineHeightBase,
    },
});
