import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CustomPopup } from './src/components/CustomPopup';
import { SplashScreen } from './src/components/SplashScreen';
import { initBaseStyles } from './src/theme/styles';
import { initNotifications } from './src/utils/notifications';
import { RootNavigator } from './src/navigation/RootNavigator';

initBaseStyles();

export default function App(): React.JSX.Element {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    initNotifications();
  }, []);

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
        <CustomPopup />
        {showSplash ? (
          <SplashScreen onFinish={() => setShowSplash(false)} />
        ) : null}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}