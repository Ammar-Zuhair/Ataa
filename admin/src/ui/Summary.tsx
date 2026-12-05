import { useWindowDimensions, View } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { Money } from './Money';
import { Progress } from './Progress';
import { styles } from './styles';
import { number, type Campaign } from './theme';

export function Summary({ campaign }: { campaign: Campaign }) {
  const { fontScale } = useWindowDimensions();
  const funding =
    campaign.funding === 'published'
      ? 'تستقبل المساهمات'
      : campaign.funding === 'paused'
        ? 'الاستقبال متوقف'
        : BigInt(campaign.confirmed) >= BigInt(campaign.target)
          ? 'اكتمل التمويل'
          : 'مغلقة';
  return (
    <View style={styles.summary}>
      <View style={styles.statusPill}>
        <Icon
          name={
            campaign.funding === 'published'
              ? 'heart-outline'
              : 'lock-closed-outline'
          }
          size={17}
        />
        <Copy style={styles.status}>{funding}</Copy>
      </View>
      <Copy muted style={styles.small}>
        الصافي المؤكد من التبرعات المعتمدة
      </Copy>
      <Money value={campaign.confirmed} />
      <Progress campaign={campaign} />
      <View style={styles.stats}>
        {[
          ['الهدف', campaign.target],
          ['المتبقي', campaign.remaining],
          ['الفائض المخصص للحالة', campaign.surplus],
          ['تبرعات معتمدة', String(campaign.count)],
        ].map(([label, value]) => (
          <View
            key={label}
            style={[
              styles.stat,
              label === 'المتبقي' && styles.remainingStat,
              fontScale > 1.4 && { width: '100%' },
            ]}
          >
            <Copy muted style={styles.small}>
              {label}
            </Copy>
            <Copy style={styles.statValue}>
              {number(value || '0')}
              {label === 'تبرعات معتمدة' ? '' : ' ر.ي'}
            </Copy>
          </View>
        ))}
      </View>
    </View>
  );
}
