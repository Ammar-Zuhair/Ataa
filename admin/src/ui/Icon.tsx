import Ionicons from '@expo/vector-icons/Ionicons';
import { palette, type IconName } from './theme';

export function Icon({
  name,
  color = palette.forest,
  size = 22,
}: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  return (
    <Ionicons
      name={name}
      color={color}
      size={size}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
