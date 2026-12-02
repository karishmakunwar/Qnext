import AuthForm from '@/components/AuthForm';

export const metadata = {
  title: 'Sign In | Qnext',
  description: 'Sign in to manage your live virtual queue and QR standee.',
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
