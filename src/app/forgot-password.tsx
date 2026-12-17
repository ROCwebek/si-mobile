import { Link, useRouter } from "expo-router";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Button } from "@/components/ui/Button";
import { requestPasswordReset } from "@/lib/api/auth";

// Step 1 of forgot password: the backend emails a 6-digit code
export default function ForgotPasswordScreen() {
  const router = useRouter();

  async function handleSubmit(email: string): Promise<string | null> {
    const result = await requestPasswordReset(email);

    if (!result.ok) {
      return result.error;
    }

    router.push({ pathname: "/reset-password", params: { email } });

    return null;
  }

  return (
    <AuthScreen
      title="Glemt adgangskode"
      description="Skriv din e-mail, så sender vi en kode, du kan bruge til at vælge en ny adgangskode."
    >
      <ForgotPasswordForm onSubmit={handleSubmit} />

      <Link href="/login" dismissTo asChild>
        <Button variant="link">Tilbage til log ind</Button>
      </Link>
    </AuthScreen>
  );
}
