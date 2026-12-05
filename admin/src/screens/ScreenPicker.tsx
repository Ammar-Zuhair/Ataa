import { View } from 'react-native';
import { useAdminPreview } from '../features/session/AdminPreviewProvider';
import screenMetadata from '../screens.json';
import { Button, Section } from '../ui';

export function ScreenPicker() {
  const { go } = useAdminPreview();

  return (
    <View testID="screen-launcher">
      <Section title="شاشات تطبيق الإدارة">
        {screenMetadata
          .filter((s) => s.id.startsWith('admin/'))
          .map((s) => (
            <Button
              key={s.id}
              title={s.title}
              secondary
              onPress={() => go(s.id.split('/')[1]!)}
            />
          ))}
      </Section>
    </View>
  );
}
