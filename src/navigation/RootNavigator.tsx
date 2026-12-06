import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { observer } from 'mobx-react-lite';
import { RootStackParamList } from '../types/navigation';
import { themeStore } from '../store/ThemeStore';
import { ThemeSwitch } from '../components/UiPrimitives';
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
                headerStyle: { backgroundColor: c.appBg },
                headerTintColor: c.ink,
                headerShadowVisible: false,
                contentStyle: { backgroundColor: c.appBg },
                headerRight: () => <ThemeSwitch />,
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
