import React from 'react';
import { View } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { palette } from './theme';

export function HumanNote({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.humanNote}>
      <Icon name="heart-outline" color={palette.coral} size={26} />
      <Copy style={styles.humanText}>{children}</Copy>
    </View>
  );
}
