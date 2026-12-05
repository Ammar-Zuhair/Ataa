import { useState } from 'react';
import { Pressable, useWindowDimensions } from 'react-native';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { palette, type IconName } from './theme';

export function ActionTile({
  title,
  subtitle,
  icon,
  onPress,
  warm = false,
}: {
  title: string;
  subtitle: string;
  icon: IconName;
  onPress: () => void;
  warm?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const { fontScale } = useWindowDimensions();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.actionTile,
        warm && { backgroundColor: palette.peach },
        fontScale > 1.4 && { width: '100%' },
        focused && styles.focused,
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} size={27} />
      <Copy style={styles.tileTitle}>{title}</Copy>
      <Copy muted style={styles.small}>
        {subtitle}
      </Copy>
      <Icon name="arrow-back" size={18} />
    </Pressable>
  );
}
