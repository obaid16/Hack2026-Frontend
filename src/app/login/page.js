import LoginClient from '@/components/auth/LoginClient';
import { isDemoModeEnabled } from '@/lib/serverAuth';

export const metadata = {
  title: 'Sign In — ExportMate AI',
  description: 'Sign in to your ExportMate AI export operations workspace.',
};

export default function LoginPage() {
  return <LoginClient demoEnabled={isDemoModeEnabled()} />;
}
