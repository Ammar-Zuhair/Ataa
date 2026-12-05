import React from 'react';
import { View } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { colors, palette } from './theme';

export function Notice({
  children,
  warning = false,
  error = false,
}: {
  children: React.ReactNode;
  warning?: boolean;
  error?: boolean;
}) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        warning && styles.warning,
        error && styles.errorNotice,
      ]}
    >
      <View style={styles.noticeHeading}>
        <Icon
          name={
            error
              ? 'alert-circle-outline'
              : warning
                ? 'information-circle-outline'
                : 'shield-checkmark-outline'
          }
          color={
            error ? colors.error : warning ? colors.warning : palette.emerald
          }
          size={20}
        />
        <Copy
          style={
            error
              ? { color: colors.error }
              : warning
                ? { color: colors.warning }
                : undefined
          }
        >
          {children}
        </Copy>
      </View>
    </View>
  );
}
