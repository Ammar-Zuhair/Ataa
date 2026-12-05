import { View } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';

export function KeyValue({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value: string;
  ltr?: boolean;
}) {
  return (
    <View style={styles.keyValue}>
      <Copy muted style={styles.small}>
        {label}
      </Copy>
      <Copy ltr={ltr} style={{ fontWeight: '600' }}>
        {value}
      </Copy>
    </View>
  );
}
