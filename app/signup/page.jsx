import SignupWizard from '@/components/SignupWizard';
import { pageSeo } from '@/lib/seo';

export const metadata = pageSeo({
  path: '/signup',
  title: 'Get Free QR Kit | Qnext',
  description:
    'Set up your business virtual queue and generate a printable QR poster in 2 minutes. Free QR kit and unlimited tokens during early access.',
  keywords: [
    'free QR code generator',
    'free QR kit',
    'create virtual queue',
    'business QR standee',
    'free queue management app',
  ],
});

export default function SignupPage() {
  return <SignupWizard />;
}
