import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackHeaderProps } from '@react-navigation/native-stack';
import Svg, { Path } from 'react-native-svg';
import { themeStore } from '../store/ThemeStore';
import { ThemeSwitch } from './UiPrimitives';

function AppHeaderComponent({
    navigation,
    options,
    route,
    back,
}: NativeStackHeaderProps): React.JSX.Element {
    const insets = useSafeAreaInsets();
    const c = themeStore.colors;
    const title = options.title ?? route.name;
    const showBack = Boolean(back) && options.headerBackVisible !== false;

    return (
        <View
            style={[
                styles.wrapper,
                {
                    paddingTop: insets.top,
                    backgroundColor: c.appBg,
                },
            ]}
        >
            <View style={styles.bar}>
                <View style={styles.sideLeft}>
                    {showBack ? (
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.75}
                            accessibilityRole="button"
                            accessibilityLabel="Go back"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            style={[
                                styles.backButton,
                                {
                                    backgroundColor: c.cardBg,
                                    borderColor: c.border,
                                },
                            ]}
                        >
                            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                                <Path
                                    d="M15 18l-6-6 6-6"
                                    stroke={c.ink}
                                    strokeWidth={2.2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </Svg>
                        </TouchableOpacity>
                    ) : null}
                </View>

                <View pointerEvents="none" style={styles.titleContainer}>
                    <Text
                        numberOfLines={1}
                        style={[styles.title, { color: c.ink }]}
                    >
                        {title}
                    </Text>
                </View>

                <View style={styles.sideRight}>
                    <ThemeSwitch />
                </View>
            </View>
        </View>
    );
}

export const AppHeader = observer(AppHeaderComponent);

const styles = StyleSheet.create({
    wrapper: {
        width: '100%',
    },
    bar: {
        height: 52,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
    },
    sideLeft: {
        minWidth: 56,
        alignItems: 'flex-start',
        justifyContent: 'center',
        zIndex: 1,
    },
    sideRight: {
        minWidth: 56,
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 1,
    },
    backButton: {
        width: 36,
        height: 36,
        borderRadius: 11,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    titleContainer: {
        position: 'absolute',
        left: 72,
        right: 72,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
});
