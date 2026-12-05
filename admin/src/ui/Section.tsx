import React from 'react';
import { View } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <View style={styles.sectionMark} />
        <Copy heading style={{ marginBottom: 0 }}>
          {title}
        </Copy>
      </View>
      {children}
    </View>
  );
}
