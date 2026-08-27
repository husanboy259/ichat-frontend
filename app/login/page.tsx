import AuthCard from '@/components/auth/AuthCard';
import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Kirish — iChat',
};

export default function LoginPage() {
  return (
    <AuthCard
      titleKey="auth.loginTitle"
      subtitleKey="auth.loginSubtitle"
      footerTextKey="auth.noAccount"
      footerLinkKey="auth.submitRegister"
      footerLinkHref="/register"
    >
      <LoginForm />
    </AuthCard>
  );
}
