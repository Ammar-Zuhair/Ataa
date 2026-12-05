import { View } from 'react-native';
import { Button } from './Button';
import { CampaignArt } from './CampaignArt';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { Money } from './Money';
import { Progress } from './Progress';
import { PulseDot } from './PulseDot';
import { styles } from './styles';
import { number, palette, type Campaign } from './theme';

export function Card({
  campaign,
  onPress,
}: {
  campaign: Campaign;
  onPress: () => void;
}) {
  const open = campaign.funding === 'published';
  return (
    <View style={styles.card}>
      <CampaignArt campaign={campaign} compact />
      <View style={styles.cardBody}>
        <View style={styles.cardLocation}>
          <Icon name="location-outline" size={16} />
          <Copy muted style={styles.small}>
            {campaign.location}
          </Copy>
        </View>
        <Copy heading style={styles.cardTitle}>
          {campaign.title}
        </Copy>
        <View style={styles.cardFunding}>
          <View style={{ flex: 1 }}>
            <Copy muted style={styles.small}>
              {open ? 'المتبقي لإكمال الهدف' : 'الصافي المؤكد'}
            </Copy>
            <Money value={open ? campaign.remaining : campaign.confirmed} />
          </View>
          <View
            style={[
              styles.statusPill,
              open && { backgroundColor: palette.peach },
            ]}
          >
            {open && <PulseDot />}
            <Copy style={styles.status}>
              {open ? 'باب العطاء مفتوح' : 'التحويل الجديد مغلق'}
            </Copy>
          </View>
        </View>
        <Progress campaign={campaign} />
        {BigInt(campaign.surplus) > 0n && (
          <Copy style={styles.small}>
            الفائض للحالة نفسها: {number(campaign.surplus)} ر.ي
          </Copy>
        )}
        <Button
          title={`تفاصيل ${campaign.title}`}
          onPress={onPress}
          gold={open}
          secondary={!open}
        />
      </View>
    </View>
  );
}
