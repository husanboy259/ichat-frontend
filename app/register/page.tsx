import AuthCard from '@/components/auth/AuthCard';
import RegisterForm from '@/components/auth/RegisterForm';

export const metadata = {
  title: "Ro'yxatdan o'tish — iChat",
};

export default function RegisterPage() {
  return (
    <AuthCard
      titleKey="auth.registerTitle"
      subtitleKey="auth.registerSubtitle"
      footerTextKey="auth.haveAccount"
      footerLinkKey="auth.submitLogin"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthCard>
  );
}
