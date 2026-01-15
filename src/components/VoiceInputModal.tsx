// Voice Input Component
import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, borderRadius } from '../theme/colors';
import { voiceInputService } from '../services/VoiceInputService';
import { useApp } from '../context/AppContext';
import Button from './Button';

interface VoiceInputModalProps {
    visible: boolean;
    onClose: () => void;
    onResult: (text: string) => void;
}

export default function VoiceInputModal({ visible, onClose, onResult }: VoiceInputModalProps) {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [pulseAnim] = useState(new Animated.Value(1));
    const { state } = useApp();

    React.useEffect(() => {
        if (visible && !isListening) {
            startListening();
        }
        return () => {
            if (isListening) {
                voiceInputService.stopListening();
            }
        };
    }, [visible]);

    React.useEffect(() => {
        if (isListening) {
            // Pulse animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.2,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        }
    }, [isListening]);

    const startListening = async () => {
        if (state.preferences.hapticFeedback) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }

        setIsListening(true);
        setTranscript('');

        await voiceInputService.startListening(
            (result) => {
                setTranscript(result.text);
                setIsListening(false);

                if (state.preferences.hapticFeedback) {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
            },
            (error) => {
                console.error('Voice input error:', error);
                setIsListening(false);

                if (state.preferences.hapticFeedback) {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                }
            }
        );
    };

    const handleConfirm = () => {
        if (transcript) {
            onResult(transcript);
            handleClose();
        }
    };

    const handleRetry = () => {
        setTranscript('');
        startListening();
    };

    const handleClose = () => {
        voiceInputService.cancel();
        setIsListening(false);
        setTranscript('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Microphone Icon */}
                    <Animated.View style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
                        <Text style={styles.icon}>🎤</Text>
                    </Animated.View>

                    {/* Status */}
                    <Text style={styles.title}>
                        {isListening ? 'Listening...' : transcript ? 'Confirm Destination' : 'Ready'}
                    </Text>

                    {/* Transcript */}
                    {transcript ? (
                        <View style={styles.transcriptContainer}>
                            <Text style={styles.transcriptLabel}>You said:</Text>
                            <Text style={styles.transcriptText}>{transcript}</Text>
                        </View>
                    ) : (
                        <Text style={styles.hint}>
                            {isListening ? 'Speak your destination clearly' : 'Tap the microphone to start'}
                        </Text>
                    )}

                    {/* Listening Indicator */}
                    {isListening && (
                        <View style={styles.waveContainer}>
                            <View style={[styles.wave, styles.wave1]} />
                            <View style={[styles.wave, styles.wave2]} />
                            <View style={[styles.wave, styles.wave3]} />
                        </View>
                    )}

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        {transcript ? (
                            <>
                                <Button
                                    title="Confirm"
                                    onPress={handleConfirm}
                                    variant="primary"
                                    size="large"
                                    icon="✓"
                                    style={styles.button}
                                />
                                <Button
                                    title="Try Again"
                                    onPress={handleRetry}
                                    variant="outline"
                                    size="medium"
                                    icon="🔁"
                                    style={styles.button}
                                />
                            </>
                        ) : !isListening ? (
                            <Button
                                title="Start Listening"
                                onPress={startListening}
                                variant="primary"
                                size="large"
                                icon="🎤"
                                style={styles.button}
                            />
                        ) : null}

                        <Button
                            title="Cancel"
                            onPress={handleClose}
                            variant="outline"
                            size="medium"
                            style={styles.button}
                        />
                    </View>

                    {/* Info */}
                    <Text style={styles.info}>
                        💡 Tip: Speak clearly and include street names or landmarks
                    </Text>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    container: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.primary,
    },
    iconContainer: {
        marginBottom: spacing.lg,
    },
    icon: {
        fontSize: 80,
    },
    title: {
        fontSize: typography.fontSizeXLarge,
        fontWeight: 'bold',
        color: colors.primaryLight,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    hint: {
        fontSize: typography.fontSizeLarge,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    transcriptContainer: {
        backgroundColor: colors.bgTertiary,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        width: '100%',
        marginBottom: spacing.xl,
        borderWidth: 2,
        borderColor: colors.success,
    },
    transcriptLabel: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
        marginBottom: spacing.xs,
    },
    transcriptText: {
        fontSize: typography.fontSizeXLarge,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    waveContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        marginBottom: spacing.xl,
    },
    wave: {
        width: 4,
        backgroundColor: colors.primary,
        marginHorizontal: spacing.xs,
        borderRadius: 2,
    },
    wave1: {
        height: 20,
    },
    wave2: {
        height: 30,
    },
    wave3: {
        height: 15,
    },
    buttonContainer: {
        width: '100%',
        gap: spacing.md,
    },
    button: {
        width: '100%',
    },
    info: {
        fontSize: typography.fontSizeSmall,
        color: colors.textMuted,
        textAlign: 'center',
        marginTop: spacing.lg,
    },
});
