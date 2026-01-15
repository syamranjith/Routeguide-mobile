// Loading Overlay Component
import React from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Modal } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../theme/colors';

interface LoadingOverlayProps {
    visible: boolean;
    message?: string;
}

export default function LoadingOverlay({ visible, message = 'Loading...' }: LoadingOverlayProps) {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            statusBarTranslucent={true}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.message}>{message}</Text>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        alignItems: 'center',
        minWidth: 200,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    message: {
        marginTop: spacing.md,
        fontSize: typography.fontSizeLarge,
        color: colors.textPrimary,
        fontWeight: '600',
    },
});
