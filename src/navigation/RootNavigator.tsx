import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { observer } from 'mobx-react-lite';
import { RootStackParamList } from '../types/navigation';
import { themeStore } from '../store/ThemeStore';
import { AppHeader } from '../components/AppHeader';
import { DealsListScreen } from '../screens/DealsListScreen';
import { CreateDealScreen } from '../screens/CreateDealScreen';
import { DealCardScreen } from '../screens/DealCardScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = observer(function RootNavigator(): React.JSX.Element {
    const c = themeStore.colors;

    return (
        <Stack.Navigator
            initialRouteName="DealsList"
            screenOptions={{
                header: props => <AppHeader {...props} />,
                contentStyle: { backgroundColor: c.appBg },
                statusBarStyle: themeStore.isDark ? 'light' : 'dark',
                scrollEdgeEffects: {
                    top: 'hidden',
                    bottom: 'hidden',
                    left: 'hidden',
                    right: 'hidden',
                },
            }}
        >
            <Stack.Screen
                name="DealsList"
                component={DealsListScreen}
                options={{ title: 'Deal Diller' }}
            />
            <Stack.Screen
                name="CreateDeal"
                component={CreateDealScreen}
                options={{ title: 'New Deal' }}
            />
            <Stack.Screen
                name="DealCard"
                component={DealCardScreen}
                options={{ title: 'Deal Card' }}
            />
        </Stack.Navigator>
    );
});
