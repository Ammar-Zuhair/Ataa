import { AdminPreviewProvider } from './src/features/session/AdminPreviewProvider';
import { AdminNavigator } from './src/navigation/AdminNavigator';
import { PreviewRoot } from './src/ui';

export default function App() {
  return (
    <PreviewRoot>
      <AdminPreviewProvider>
        <AdminNavigator />
      </AdminPreviewProvider>
    </PreviewRoot>
  );
}
