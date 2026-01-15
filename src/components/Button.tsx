// Reusable Button Component
import React from 'react';
import { StyleSheet, TouchableOpacity, Text, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, typography, touchTargets, borderRadius } from '../theme/colors';
import { useApp } from '../context/AppContext';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'outline';
    size?: 'small' | 'medium' | 'large';
    icon?: string;
    loading?: boolean;
    disabled?: boolean;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    style?: ViewStyle;
}

export default function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'large',
    icon,
    loading = false,
    disabled = false,
    accessibilityLabel,
    accessibilityHint,
    style,
}: ButtonProps) {
    const { state } = useApp();

    const handlePress = () => {
        if (state.preferences.hapticFeedback) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        onPress();
    };

    const buttonStyle = [
        styles.button,
        styles[`button_${variant}`],
        styles[`button_${size}`],
        (disabled || loading) && styles.buttonDisabled,
        style,
    ];

    const textStyle = [
        styles.text,
        styles[`text_${variant}`],
        styles[`text_${size}`],
    ];

    return (
        <TouchableOpacity
            style={buttonStyle}
            onPress={handlePress}
            disabled={disabled || loading}
            accessible={true}
            accessibilityLabel={accessibilityLabel || title}
            accessibilityHint={accessibilityHint}
            accessibilityRole="button"
        >
            {loading ? (
                <ActivityIndicator color={variant === 'outline' ? colors.primary : '#ffffff'} />
            ) : (
                <>
                    {icon && <Text style={styles.icon}>{icon}</Text>}
                    <Text style={textStyle}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: borderRadius.md,
        borderWidth: 2,
    },
    button_primary: {
        backgroundColor: colors.primary,
        borderColor: colors.primaryLight,
    },
    button_secondary: {
        backgroundColor: colors.secondary,
        borderColor: colors.success,
    },
    button_danger: {
        backgroundColor: colors.danger,
        borderColor: colors.error,
    },
    button_outline: {
        backgroundColor: 'transparent',
        borderColor: colors.primary,
    },
    button_small: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        minHeight: touchTargets.min,
    },
    button_medium: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        minHeight: touchTargets.min,
    },
    button_large: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        minHeight: touchTargets.large,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    text: {
        fontWeight: '600',
    },
    text_primary: {
        color: '#ffffff',
    },
    text_secondary: {
        color: '#ffffff',
    },
    text_danger: {
        color: '#ffffff',
    },
    text_outline: {
        color: colors.primary,
    },
    text_small: {
        fontSize: typography.fontSizeBase,
    },
    text_medium: {
        fontSize: typography.fontSizeLarge,
    },
    text_large: {
        fontSize: typography.fontSizeLarge,
    },
    icon: {
        fontSize: 24,
        marginRight: spacing.sm,
    },
});
