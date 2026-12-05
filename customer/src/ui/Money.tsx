import { View } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';
import { number } from './theme';

export function Money({ value }: { value: string }) {
  return (
    <View style={styles.moneyRow}>
      <Copy ltr style={styles.money}>
        {number(value)}
      </Copy>
      <Copy muted>ر.ي</Copy>
    </View>
  );
}
