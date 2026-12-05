import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  AppState,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Motion } from './contexts';
import { styles } from './styles';
import { palette } from './theme';

export function PreviewRoot({ children }: { children: React.ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    NotoSansArabic: require('../../assets/NotoSansArabic.ttf'),
  });
  const [systemReduced, setSystemReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setSystemReduced)
      .catch(() => setSystemReduced(true));
    const motion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setSystemReduced,
    );
    const state = AppState.addEventListener('change', (next) =>
      setActive(next === 'active'),
    );
    return () => {
      motion.remove();
      state.remove();
    };
  }, []);
  if (!fontsLoaded && !fontError)
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={palette.emerald} />
        <Text>تحميل الخط العربي…</Text>
      </View>
    );
  return (
    <Motion.Provider
      value={{
        enabled: !systemReduced && !paused && active,
        systemReduced,
        paused,
        toggle: () => setPaused((value) => !value),
      }}
    >
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {children}
      </SafeAreaProvider>
    </Motion.Provider>
  );
}
