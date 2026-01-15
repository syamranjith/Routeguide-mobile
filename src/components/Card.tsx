// Reusable Card Component
import React, { ReactNode } from 'react';
import { StyleSheet, View, Text, ViewStyle } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../theme/colors';

interface CardProps {
    children: ReactNode;
    title?: string;
    subtitle?: string;
    variant?: 'default' | 'primary' | 'warning' | 'danger' | 'success';
    style?: ViewStyle;
}

export default function Card({ children, title, subtitle, variant = 'default', style }: CardProps) {
    const cardStyle = [
        styles.card,
        styles[`card_${variant}`],
        style,
    ];

    return (
        <View style={cardStyle}>
            {title && (
                <View style={styles.header}>
                    <Text style={[styles.title, styles[`title_${variant}`]]}>{title}</Text>
                    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>
            )}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.bgCard,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: colors.border,
    },
    card_default: {
        borderColor: colors.border,
    },
    card_primary: {
        borderColor: colors.primary,
        borderLeftWidth: 4,
    },
    card_warning: {
        borderColor: colors.warning,
        borderLeftWidth: 4,
    },
    card_danger: {
        borderColor: colors.danger,
        borderLeftWidth: 4,
    },
    card_success: {
        borderColor: colors.success,
        borderLeftWidth: 4,
    },
    header: {
        marginBottom: spacing.md,
    },
    title: {
        fontSize: typography.fontSizeLarge,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    title_default: {
        color: colors.textPrimary,
    },
    title_primary: {
        color: colors.primaryLight,
    },
    title_warning: {
        color: colors.warning,
    },
    title_danger: {
        color: colors.danger,
    },
    title_success: {
        color: colors.success,
    },
    subtitle: {
        fontSize: typography.fontSizeBase,
        color: colors.textMuted,
    },
});
