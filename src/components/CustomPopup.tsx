import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { popupStore, PopupType } from '../store/PopupStore';
import { themeStore } from '../store/ThemeStore';

const ICON_BY_TYPE: Record<PopupType, string> = {
    success: '✓',
    warning: '!',
    danger: '✕',
    info: 'i',
};

export const CustomPopup = observer(function CustomPopup(): React.JSX.Element | null {
    const current = popupStore.current;
    const c = themeStore.colors;
    const insets = useSafeAreaInsets();
    const translateY = useRef(new Animated.Value(-24)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (current) {
            translateY.setValue(-20);
            opacity.setValue(0);
            Animated.parallel([
                Animated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    damping: 18,
                    stiffness: 220,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 180,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [current, opacity, translateY]);

    if (!current) {
        return null;
    }

    const accentByType: Record<PopupType, { fg: string; bg: string }> = {
        success: { fg: c.done, bg: c.doneSoft },
        warning: { fg: c.active, bg: c.activeSoft },
        danger: { fg: c.danger, bg: c.dangerSoft },
        info: { fg: c.accent, bg: c.accentSoft },
    };

    const tone = accentByType[current.type];

    return (
        <View
            pointerEvents="box-none"
            style={[styles.container, { top: Math.max(insets.top + 8, 16) }]}
        >
            <Animated.View
                style={[
                    styles.card,
                    {
                        backgroundColor: c.cardBg,
                        borderColor: c.border,
                        shadowColor: '#000',
                        opacity,
                        transform: [{ translateY }],
                    },
                ]}
            >
                <Pressable
                    onPress={() => popupStore.hide(current.id)}
                    style={styles.pressable}
                >
                    <View style={[styles.iconBadge, { backgroundColor: tone.bg }]}>
                        <Text style={[styles.iconText, { color: tone.fg }]}>
                            {ICON_BY_TYPE[current.type]}
                        </Text>
                    </View>
                    <View style={styles.textCol}>
                        <Text style={[styles.title, { color: c.ink }]} numberOfLines={2}>
                            {current.title}
                        </Text>
                        {current.description ? (
                            <Text
                                style={[styles.description, { color: c.subInk }]}
                                numberOfLines={3}
                            >
                                {current.description}
                            </Text>
                        ) : null}
                    </View>
                    <Text style={[styles.dismiss, { color: c.subInk }]}>✕</Text>
                </Pressable>
            </Animated.View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 16,
        right: 16,
        zIndex: 9999,
        alignItems: 'center',
    },
    card: {
        width: '100%',
        maxWidth: 280,
        borderRadius: 16,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 16,
        elevation: 8,
    },
    pressable: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        gap: 12,
    },
    iconBadge: {
        width: 30,
        height: 30,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconText: {
        fontSize: 14,
        fontWeight: '800',
    },
    textCol: {
        flex: 1,
        gap: 2,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
    },
    description: {
        fontSize: 12,
        lineHeight: 16,
    },
    dismiss: {
        fontSize: 13,
        fontWeight: '600',
        paddingHorizontal: 4,
    },
});
