import AuthForm from '@/components/AuthForm';
import { pageSeo } from '@/lib/seo';

export const metadata = {
  ...pageSeo({
    path: '/login',
    title: 'Sign In | Qnext',
    description: 'Sign in to manage your live virtual queue and QR standee.',
    keywords: ['Qnext login', 'staff portal', 'queue dashboard login'],
  }),
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
