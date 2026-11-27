import { AuthForm } from "@/features/auth/components/auth-form";

type LoginPageProps = {
  searchParams: Promise<{
    session?: string;
    registered?: string;
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, registered, session } = await searchParams;
  return (
    <AuthForm
      mode="login"
      sessionExpired={session === "expired"}
      registrationCompleted={registered === "1"}
      nextPath={next}
    />
  );
}
