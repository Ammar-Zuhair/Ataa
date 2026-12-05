import { useContext, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ActiveRoute } from './contexts';
import { Copy } from './Copy';
import { Icon } from './Icon';
import { styles } from './styles';
import { colors, palette, type IconName } from './theme';

export function Tab({
  label,
  onPress,
  routes,
}: {
  label: string;
  onPress: () => void;
  routes: string[];
}) {
  const active = routes.includes(useContext(ActiveRoute));
  const [focused, setFocused] = useState(false);
  const icons: Record<string, IconName> = {
    الحالات: 'grid-outline',
    متابعتي: 'receipt-outline',
    حسابي: 'person-outline',
    الرئيسية: 'home-outline',
    المراجعة: 'documents-outline',
    التقارير: 'bar-chart-outline',
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      aria-selected={active}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.tab,
        active && styles.activeTab,
        focused && styles.focused,
      ]}
    >
      <Icon
        name={icons[label] || 'ellipse-outline'}
        color={active ? palette.emerald : colors['fg-muted']}
        size={23}
      />
      <Copy
        style={[
          styles.tabLabel,
          active && { color: palette.emerald, fontWeight: '700' },
        ]}
      >
        {label}
      </Copy>
      {active && <View style={styles.tabMarker} />}
    </Pressable>
  );
}
