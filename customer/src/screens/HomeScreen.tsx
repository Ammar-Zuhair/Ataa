import React from 'react';
import { View } from 'react-native';
import { useDonationFlow } from '../features/donations/DonationFlowProvider';
import fixtures from '../fixtures.json';
import { Card, Copy, CustomerWelcome, HumanNote } from '../ui';

export function HomeScreen() {
  const { setSelectedId, go } = useDonationFlow();

  return (
    <>
      <CustomerWelcome />
      <View style={{ marginTop: 16 }}>
        <Copy heading style={{ marginBottom: 0 }}>
          حكايات تنتظر عطاءك
        </Copy>
        <Copy muted style={{ fontSize: 14 }}>
          اختر ما يلامس قلبك.
        </Copy>
      </View>
      {fixtures.campaigns.map((c, index) => (
        <React.Fragment key={c.id}>
          <Card
            campaign={c}
            onPress={() => {
              setSelectedId(c.id);
              go('detail');
            }}
          />
          {index === 0 && (
            <HumanNote>
              حين نتقاسم الخير، تصبح المسافات أقصر… والأمل أقرب.
            </HumanNote>
          )}
        </React.Fragment>
      ))}
      <HumanNote>
        لست مضطرًا لأن تفعل كل شيء. مساهمةٌ تناسبك قد تكون بداية خير.
      </HumanNote>
    </>
  );
}
