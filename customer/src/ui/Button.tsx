import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { colors, palette } from './theme';

export function Button({
  title,
  onPress,
  disabled = false,
  secondary = false,
  danger = false,
  testID,
  gold = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  danger?: boolean;
  testID?: string;
  gold?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const ink = disabled
    ? colors['fg-muted']
    : danger
      ? colors.error
      : secondary
        ? palette.forest
        : gold
          ? palette.goldInk
          : '#FFFFFF';
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        danger && styles.danger,
        gold && { borderColor: palette.gold },
        disabled && styles.disabled,
        focused && styles.focused,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {!secondary && !danger && !disabled && (
        <LinearGradient
          pointerEvents="none"
          colors={
            gold ? ['#FADC9B', palette.gold] : [palette.emerald, palette.forest]
          }
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Copy style={[styles.buttonText, { color: ink }]}>{title}</Copy>
      {!disabled && !danger && (
        <Icon
          name={secondary ? 'chevron-back' : 'arrow-back'}
          color={ink}
          size={20}
        />
      )}
    </Pressable>
  );
}
