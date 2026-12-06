import React from 'react';
import {
    TouchableOpacity,
    Text,
    View,
    ViewStyle,
    StyleSheet,
    Pressable,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { DealStatus } from '../types/deal';
import { themeStore } from '../store/ThemeStore';

interface ButtonProps {
    label: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'danger';
    size?: 'sm' | 'md';
    disabled?: boolean;
    style?: ViewStyle;
}

export const ReButton = observer(function ReButton({
    label,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    style,
}: ButtonProps): React.JSX.Element {
    const c = themeStore.colors;

    const bgByVariant: Record<NonNullable<ButtonProps['variant']>, string> = {
        primary: c.accent,
        secondary: c.mutedBg,
        outline: c.cardBg,
        ghost: 'transparent',
        success: c.done,
        danger: c.danger,
    };

    const borderByVariant: Record<NonNullable<ButtonProps['variant']>, string | undefined> = {
        primary: undefined,
        secondary: c.border,
        outline: c.border,
        ghost: undefined,
        success: undefined,
        danger: undefined,
    };

    const textByVariant: Record<NonNullable<ButtonProps['variant']>, string> = {
        primary: c.accentForeground,
        secondary: c.ink,
        outline: c.ink,
        ghost: c.subInk,
        success: '#FFFFFF',
        danger: '#FFFFFF',
    };

    const borderColor = borderByVariant[variant];

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled}
            activeOpacity={0.78}
            style={[
                styles.button,
                size === 'sm' ? styles.buttonSm : styles.buttonMd,
                {
                    backgroundColor: bgByVariant[variant],
                    borderWidth: borderColor ? 1 : 0,
                    borderColor,
                },
                disabled ? styles.disabled : undefined,
                style,
            ]}
        >
            <Text
                style={[
                    styles.buttonText,
                    size === 'sm' ? styles.buttonTextSm : undefined,
                    { color: textByVariant[variant] },
                ]}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
});

interface BadgeProps {
    status: DealStatus;
    isOverdue?: boolean;
}

export const StatusBadge = observer(function StatusBadge({
    status,
    isOverdue = false,
}: BadgeProps): React.JSX.Element {
    const c = themeStore.colors;
    const isClosed = status === 'closed';
    const dotColor = isClosed ? c.done : isOverdue ? c.danger : c.active;
    const bgColor = isClosed ? c.doneSoft : isOverdue ? c.dangerSoft : c.activeSoft;
    const label = isClosed ? 'Closed' : isOverdue ? 'Overdue' : 'Active';

    return (
        <View style={[styles.badge, { backgroundColor: bgColor }]}>
            <View style={[styles.badgeDot, { backgroundColor: dotColor }]} />
            <Text style={[styles.badgeText, { color: dotColor }]}>
                {label}
            </Text>
        </View>
    );
});

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
}

export const SurfaceCard = observer(function SurfaceCard({
    children,
    style,
}: CardProps): React.JSX.Element {
    const c = themeStore.colors;
    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: c.cardBg,
                    borderColor: c.border,
                },
                style,
            ]}
        >
            {children}
        </View>
    );
});

export const ThemeSwitch = observer(function ThemeSwitch(): React.JSX.Element {
    const c = themeStore.colors;
    const isDark = themeStore.isDark;

    return (
        <Pressable
            onPress={() => themeStore.toggleTheme()}
            accessibilityRole="switch"
            accessibilityState={{ checked: isDark }}
            accessibilityLabel="Toggle dark theme"
            style={[
                styles.switchTrack,
                {
                    backgroundColor: isDark ? c.accent : c.mutedBg,
                    borderColor: isDark ? c.accent : c.border,
                },
            ]}
        >
            <View
                style={[
                    styles.switchThumb,
                    {
                        backgroundColor: isDark ? c.accentForeground : c.cardBg,
                        transform: [{ translateX: isDark ? 20 : 0 }],
                    },
                ]}
            >
                <Text style={styles.switchIcon}>{isDark ? '☾' : '☀'}</Text>
            </View>
        </Pressable>
    );
});

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
    },
    button: {
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonMd: {
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    buttonSm: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 10,
    },
    buttonText: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.1,
    },
    buttonTextSm: {
        fontSize: 13,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 999,
        paddingVertical: 4,
        paddingHorizontal: 10,
        alignSelf: 'flex-start',
    },
    badgeDot: {
        width: 6,
        height: 6,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    disabled: {
        opacity: 0.45,
    },
    switchTrack: {
        width: 48,
        height: 28,
        borderRadius: 999,
        borderWidth: 1,
        padding: 2,
        justifyContent: 'center',
    },
    switchThumb: {
        width: 22,
        height: 22,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 2,
        elevation: 2,
    },
    switchIcon: {
        fontSize: 11,
        lineHeight: 14,
    },
});
