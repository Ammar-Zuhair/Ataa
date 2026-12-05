import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { palette } from './theme';

export function CustomerWelcome() {
  return (
    <LinearGradient
      colors={[palette.forest, palette.emerald]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.welcome}
    >
      <View
        pointerEvents="none"
        accessible={false}
        style={StyleSheet.absoluteFill}
      >
        <View style={styles.welcomeRing} />
        <View style={styles.welcomePetal} />
      </View>
      <Copy style={styles.welcomeEyebrow}>الخير يبدأ بقلبٍ قريب</Copy>
      <Copy heading style={styles.welcomeTitle}>
        بعضُ عطائك،{'\n'}كثيرٌ من الأمل.
      </Copy>
      <View
        accessible={false}
        style={{ position: 'absolute', left: 22, bottom: 21 }}
      >
        <Icon name="heart" size={27} color={palette.gold} />
      </View>
    </LinearGradient>
  );
}
