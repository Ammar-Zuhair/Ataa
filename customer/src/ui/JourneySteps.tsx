import { useWindowDimensions, View } from 'react-native';
import { Copy } from './Copy';
import { styles } from './styles';
import { number, palette } from './theme';

export function JourneySteps({ current }: { current: number }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View accessibilityLabel={`الخطوة ${current} من 3`} style={styles.journey}>
      {['المبلغ', 'التحويل', 'الإيصال'].map((label, i) => (
        <View
          key={label}
          style={[
            styles.journeyStep,
            i + 1 === current && styles.journeyActive,
            fontScale > 1.4 && { flexBasis: '100%' },
          ]}
        >
          <View
            style={[
              styles.journeyNumber,
              i + 1 <= current && { backgroundColor: palette.emerald },
            ]}
          >
            <Copy
              style={{
                color: i + 1 <= current ? '#FFFFFF' : palette.forest,
                fontSize: 14,
              }}
            >
              {number(i + 1)}
            </Copy>
          </View>
          <Copy
            style={[
              styles.small,
              { textAlign: 'center', alignSelf: 'stretch' },
            ]}
          >
            {label}
          </Copy>
        </View>
      ))}
    </View>
  );
}
