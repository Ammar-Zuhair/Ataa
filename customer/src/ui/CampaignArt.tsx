import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { palette, type Campaign, type IconName } from './theme';

export function CampaignArt({
  campaign,
  compact = false,
}: {
  campaign: Campaign;
  compact?: boolean;
}) {
  const theme: { gradient: [string, string]; icon: IconName; line: string } =
    campaign.id === 'water'
      ? {
          gradient: ['#075B61', '#073F39'],
          icon: 'water-outline',
          line: 'قطرةُ خير… تقرّب الماء',
        }
      : campaign.id === 'care'
        ? {
            gradient: ['#974B38', '#643127'],
            icon: 'medkit-outline',
            line: 'وقفةٌ مع رحلة العلاج',
          }
        : campaign.id === 'school'
          ? {
              gradient: ['#356958', '#204B42'],
              icon: 'book-outline',
              line: 'للغد مساحةٌ نتشاركها',
            }
          : {
              gradient: ['#435F74', '#2A4050'],
              icon: 'heart-outline',
              line: 'لكل مساهمة حكاية',
            };
  return (
    <LinearGradient
      colors={theme.gradient}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.art, compact && { minHeight: 80 }]}
    >
      <View
        pointerEvents="none"
        accessible={false}
        style={StyleSheet.absoluteFill}
      >
        <View style={styles.artRing} />
        <View style={styles.artBand} />
        <View style={styles.artIcon}>
          <Icon name={theme.icon} size={70} color={palette.gold} />
        </View>
      </View>
      <View style={styles.artMeta}>
        <Copy style={styles.onDarkSmall}>رسم تعبيري</Copy>
        <Copy style={styles.artNumber}>{campaign.number}</Copy>
      </View>
      <Copy style={styles.artLine}>{theme.line}</Copy>
    </LinearGradient>
  );
}
