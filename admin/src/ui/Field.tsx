import { useState } from 'react';
import { Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';

export function Field({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  keyboard = 'default',
  multiline = false,
  secure = false,
  ltr = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  keyboard?: KeyboardTypeOptions;
  multiline?: boolean;
  secure?: boolean;
  ltr?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text nativeID={`${id}-label`} style={[styles.text, styles.label]}>
        {label}
      </Text>
      <TextInput
        testID={id}
        value={value}
        onChangeText={onChange}
        accessibilityLabel={label}
        accessibilityLabelledBy={`${id}-label`}
        accessibilityHint={error || hint}
        keyboardType={keyboard}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        multiline={multiline}
        secureTextEntry={secure}
        autoCapitalize="none"
        allowFontScaling
        textAlign={ltr ? 'left' : 'right'}
        style={[
          styles.input,
          multiline && styles.textarea,
          ltr && styles.ltr,
          focused && styles.focused,
          !!error && styles.inputError,
        ]}
      />
      {!!hint && (
        <Copy muted style={styles.small}>
          {hint}
        </Copy>
      )}
      {!!error && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[styles.text, styles.error]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}
