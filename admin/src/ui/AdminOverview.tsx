import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { Button } from './Button';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { number, palette } from './theme';

export function AdminOverview({
  pending,
  campaigns,
  onReview,
  canReview,
}: {
  pending: number;
  campaigns: number;
  onReview: () => void;
  canReview: boolean;
}) {
  return (
    <LinearGradient
      colors={[palette.forest, '#135B52']}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.adminHero}
    >
      <View accessible={false} pointerEvents="none" style={styles.adminRing} />
      <View style={styles.welcomeBottom}>
        <Copy style={styles.welcomeEyebrow}>أمانة العطاء</Copy>
        <Icon name="shield-checkmark-outline" color={palette.gold} size={30} />
      </View>
      <Copy heading style={styles.adminHeroTitle}>
        كل مراجعة دقيقة،{'\n'}تحفظ أثرَ العطاء.
      </Copy>
      <View style={styles.adminMetrics}>
        <View style={styles.adminMetric}>
          <Copy style={styles.metricValue}>{number(pending)}</Copy>
          <Copy style={styles.onDarkSmall}>إيصالات تنتظر المراجعة</Copy>
        </View>
        <View style={styles.adminMetric}>
          <Copy style={styles.metricValue}>{number(campaigns)}</Copy>
          <Copy style={styles.onDarkSmall}>حالات في المثال</Copy>
        </View>
      </View>
      {canReview && <Button title="مراجعة الإيصالات" onPress={onReview} gold />}
    </LinearGradient>
  );
}
