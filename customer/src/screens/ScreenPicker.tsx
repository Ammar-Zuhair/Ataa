import { View } from 'react-native';
import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import screenMetadata from '../screens.json';
import { Button, Section } from '../ui';

export function ScreenPicker() {
  const { go } = useDonationFlow();

  return (
    <View testID="screen-launcher">
      <Section title="شاشات عطاء">
        {screenMetadata
          .filter((s) => s.id.startsWith('donor/'))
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
