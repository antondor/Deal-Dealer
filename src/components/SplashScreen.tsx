import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { observer } from 'mobx-react-lite';
import { themeStore } from '../store/ThemeStore';
import { GradientTitle } from './GradientTitle';
import DealSeal from '../../assets/icons/deal-seal.svg';

interface SplashScreenProps {
    onFinish: () => void;
}

export const SplashScreen = observer(function SplashScreen({
    onFinish,
}: SplashScreenProps): React.JSX.Element {
    const c = themeStore.colors;
    const opacity = useRef(new Animated.Value(1)).current;
    const scale = useRef(new Animated.Value(0.92)).current;

    useEffect(() => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            damping: 14,
            stiffness: 160,
        }).start();

        const timer = setTimeout(() => {
            Animated.timing(opacity, {
                toValue: 0,
                duration: 280,
                useNativeDriver: true,
            }).start(() => {
                onFinish();
            });
        }, 1000);

        return () => clearTimeout(timer);
    }, [onFinish, opacity, scale]);

    return (
        <Animated.View
            style={[
                styles.container,
                { backgroundColor: c.appBg, opacity },
            ]}
        >
            <Animated.View style={[styles.center, { transform: [{ scale }] }]}>
                <View
                    style={[
                        styles.logoBox,
                        { backgroundColor: c.cardBg, borderColor: c.border },
                    ]}
                >
                    <DealSeal width={64} height={64} />
                </View>
                <GradientTitle text="Deal Dealer" />
                <Text style={[styles.subtitle, { color: c.subInk }]}>
                    Deals, terms & photo proof
                </Text>
            </Animated.View>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 10000,
        alignItems: 'center',
        justifyContent: 'center',
    },
    center: {
        alignItems: 'center',
        gap: 12,
    },
    logoBox: {
        width: 96,
        height: 96,
        borderRadius: 24,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
        elevation: 6,
    },
    subtitle: {
        fontSize: 14,
        fontWeight: '500',
    },
});
