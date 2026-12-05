import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';
import { number, palette, type Campaign } from './theme';

export function Progress({ campaign }: { campaign: Campaign }) {
  const percent = Math.min(
    100,
    Number((BigInt(campaign.confirmed) * 100n) / BigInt(campaign.target)),
  );
  return (
    <View style={styles.progressGroup}>
      <View style={styles.progressLabels}>
        <Copy muted style={styles.small}>
          من هدف التمويل
        </Copy>
        <Copy style={styles.percentage}>{number(percent)}٪</Copy>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="التقدم نحو هدف التمويل"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        style={styles.progress}
      >
        <LinearGradient
          colors={[palette.teal, palette.emerald]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 0 }}
          style={[styles.progressFill, { width: `${percent}%` }]}
        />
      </View>
    </View>
  );
}
