import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { styles } from './styles';

export function Copy({
  children,
  style,
  muted = false,
  heading = false,
  ltr = false,
  testID,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  heading?: boolean;
  ltr?: boolean;
  testID?: string;
}) {
  return (
    <Text
      testID={testID}
      accessibilityRole={heading ? 'header' : undefined}
      allowFontScaling
      style={[
        styles.text,
        muted && styles.muted,
        heading && styles.heading,
        ltr && styles.ltr,
        style,
      ]}
    >
      {children}
    </Text>
  );
}
