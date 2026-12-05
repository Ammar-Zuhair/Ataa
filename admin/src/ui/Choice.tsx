import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { palette } from './theme';

export function Choice({
  label,
  checked,
  onChange,
  radio = false,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  radio?: boolean;
  disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole={radio ? 'radio' : 'checkbox'}
      accessibilityLabel={label}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityState={{ checked, disabled }}
      aria-checked={checked}
      onPress={() => onChange(!checked)}
      disabled={disabled}
      style={[
        styles.choice,
        checked && styles.selected,
        focused && styles.focused,
      ]}
    >
      <View
        style={[
          styles.choiceMark,
          radio && { borderRadius: 12 },
          checked && { backgroundColor: palette.emerald },
        ]}
      >
        {checked && <Icon name="checkmark" color="#FFFFFF" size={18} />}
      </View>
      <Copy style={styles.choiceText}>{label}</Copy>
    </Pressable>
  );
}
