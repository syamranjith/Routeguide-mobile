// Hazard Detector Component with Camera
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, borderRadius } from '../theme/colors';
import { audioEngine } from '../services/AudioEngine';
import { HAZARD_CONFIG, CONFIG } from '../utils/config';
import { useNavigation } from '../context/NavigationContext';
import { useApp } from '../context/AppContext';

interface HazardDetectorProps {
    isActive: boolean;
}

export default function HazardDetector({ isActive }: HazardDetectorProps) {
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [isDetecting, setIsDetecting] = useState(false);
    const { addHazard } = useNavigation();
    const { state: appState } = useApp();
    const detectionInterval = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        requestCameraPermission();
    }, []);

    useEffect(() => {
        if (isActive && hasPermission && appState.preferences.cameraDetection) {
            startDetection();
        } else {
            stopDetection();
        }

        return () => stopDetection();
    }, [isActive, hasPermission, appState.preferences.cameraDetection]);

    const requestCameraPermission = async () => {
        try {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');

            if (status !== 'granted') {
                audioEngine.announceSystem('ERROR_CAMERA');
            }
        } catch (error) {
            console.error('Camera permission error:', error);
            setHasPermission(false);
        }
    };

    const startDetection = () => {
        if (isDetecting) return;

        setIsDetecting(true);
        console.log('Hazard detection started');

        // Simulate hazard detection every 500ms
        detectionInterval.current = setInterval(() => {
            simulateHazardDetection();
        }, CONFIG.HAZARDS.DETECTION_INTERVAL);
    };

    const stopDetection = () => {
        if (detectionInterval.current) {
            clearInterval(detectionInterval.current);
            detectionInterval.current = null;
        }
        setIsDetecting(false);
        console.log('Hazard detection stopped');
    };

    const simulateHazardDetection = () => {
        // Randomly detect hazards for demo (10% chance per check)
        if (Math.random() < 0.1) {
            const hazardTypes = Object.keys(HAZARD_CONFIG);
            const randomType = hazardTypes[Math.floor(Math.random() * hazardTypes.length)];
            const distance = Math.floor(Math.random() * 15) + 5; // 5-20 meters

            detectHazard(randomType, distance);
        }
    };

    const detectHazard = (type: string, distance: number) => {
        const hazardConfig = HAZARD_CONFIG[type];
        if (!hazardConfig) return;

        // Create hazard object
        const hazard = {
            type,
            distance,
            detectedAt: Date.now(),
        };

        // Add to navigation context
        addHazard(hazard);

        // Announce via audio
        audioEngine.announceHazard(type, distance);

        // Haptic feedback
        if (appState.preferences.hapticFeedback) {
            if (hazardConfig.priority >= CONFIG.AUDIO.ALERT_PRIORITY.CRITICAL) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            } else if (hazardConfig.priority >= CONFIG.AUDIO.ALERT_PRIORITY.HIGH) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            } else {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
        }

        console.log(`Hazard detected: ${type} at ${distance}m`);
    };

    if (!hasPermission) {
        return (
            <View style={styles.permissionContainer}>
                <Text style={styles.permissionText}>
                    📷 Camera permission required for hazard detection
                </Text>
                <TouchableOpacity
                    style={styles.permissionButton}
                    onPress={requestCameraPermission}
                >
                    <Text style={styles.permissionButtonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!appState.preferences.cameraDetection) {
        return (
            <View style={styles.disabledContainer}>
                <Text style={styles.disabledText}>
                    📷 Camera detection disabled in settings
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing="back"
            >
                <View style={styles.overlay}>
                    <View style={styles.statusBadge}>
                        <View style={[styles.statusDot, isDetecting && styles.statusDotActive]} />
                        <Text style={styles.statusText}>
                            {isDetecting ? 'Detecting' : 'Standby'}
                        </Text>
                    </View>

                    {/* Detection frame */}
                    <View style={styles.detectionFrame}>
                        <View style={[styles.corner, styles.cornerTopLeft]} />
                        <View style={[styles.corner, styles.cornerTopRight]} />
                        <View style={[styles.corner, styles.cornerBottomLeft]} />
                        <View style={[styles.corner, styles.cornerBottomRight]} />
                    </View>

                    <Text style={styles.hint}>
                        Camera scanning for obstacles and hazards
                    </Text>
                </View>
            </CameraView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 200,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginBottom: spacing.md,
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'space-between',
        padding: spacing.md,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        alignSelf: 'flex-start',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.textMuted,
        marginRight: spacing.sm,
    },
    statusDotActive: {
        backgroundColor: colors.success,
    },
    statusText: {
        color: '#ffffff',
        fontSize: typography.fontSizeSmall,
        fontWeight: '600',
    },
    detectionFrame: {
        position: 'absolute',
        top: '30%',
        left: '20%',
        right: '20%',
        bottom: '30%',
    },
    corner: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderColor: colors.primary,
        borderWidth: 3,
    },
    cornerTopLeft: {
        top: 0,
        left: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    cornerTopRight: {
        top: 0,
        right: 0,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
    },
    cornerBottomLeft: {
        bottom: 0,
        left: 0,
        borderRightWidth: 0,
        borderTopWidth: 0,
    },
    cornerBottomRight: {
        bottom: 0,
        right: 0,
        borderLeftWidth: 0,
        borderTopWidth: 0,
    },
    hint: {
        color: '#ffffff',
        fontSize: typography.fontSizeSmall,
        textAlign: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: spacing.sm,
        borderRadius: borderRadius.sm,
    },
    permissionContainer: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 2,
        borderColor: colors.border,
        alignItems: 'center',
    },
    permissionText: {
        fontSize: typography.fontSizeBase,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    permissionButton: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    permissionButtonText: {
        color: '#ffffff',
        fontSize: typography.fontSizeBase,
        fontWeight: '600',
    },
    disabledContainer: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 2,
        borderColor: colors.border,
    },
    disabledText: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
        textAlign: 'center',
    },
});
