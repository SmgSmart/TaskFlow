import { AuthForm } from "@/components/AuthForm";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; reason?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  let initialNotice: string | null = null;
  if (params.reason === "session_expired") {
    initialNotice = "Your session has expired. Please sign in again.";
  } else if (params.error === "auth_callback_failed") {
    initialNotice = "Email confirmation link was invalid or expired. Please sign in or try again.";
  }

  return <AuthForm mode="login" initialNotice={initialNotice} />;
}
