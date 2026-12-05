import { useContext, useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { Motion } from './contexts';
import { styles } from './styles';

export function PulseDot() {
  const { enabled } = useContext(Motion);
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    value.setValue(0);
    if (!enabled) return;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
      { iterations: 3 },
    );
    animation.start();
    return () => {
      animation.stop();
      value.setValue(0);
    };
  }, [enabled, value]);
  return (
    <View
      testID="attention-pulse"
      accessible={false}
      pointerEvents="none"
      style={styles.dotContainer}
    >
      <Animated.View
        style={[
          styles.dotHalo,
          {
            opacity: value.interpolate({
              inputRange: [0, 1],
              outputRange: [0.15, 0.5],
            }),
            transform: [
              {
                scale: value.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.7],
                }),
              },
            ],
          },
        ]}
      />
      <View style={styles.dot} />
    </View>
  );
}
