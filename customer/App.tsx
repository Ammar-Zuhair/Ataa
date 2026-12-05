import { DonationFlowProvider } from './src/features/donations/DonationFlowProvider';
import { PublicNavigator } from './src/navigation/PublicNavigator';
import { PreviewRoot } from './src/ui';

export default function App() {
  return (
    <PreviewRoot>
      <DonationFlowProvider>
        <PublicNavigator />
      </DonationFlowProvider>
    </PreviewRoot>
  );
}
