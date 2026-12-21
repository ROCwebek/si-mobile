import { Link, useLocalSearchParams } from "expo-router";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { LoginForm } from "@/components/auth/LoginForm";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { useSession } from "@/hooks/use-session";

// After a successful login, Stack.Protected in _layout.tsx leaves this screen
export default function LoginScreen() {
  const { signIn } = useSession();
  // Set by reset-password.tsx when it sends the user back here
  const { passwordReset } = useLocalSearchParams<{ passwordReset?: string }>();

  return (
    <AuthScreen title="Log ind">
      {passwordReset === "success" && (
        <Notice>Din adgangskode er ændret. Log ind med den nye adgangskode.</Notice>
      )}

      <LoginForm onSubmit={signIn} />

      <Link href="/forgot-password" asChild>
        <Button variant="link">Glemt adgangskode?</Button>
      </Link>
    </AuthScreen>
  );
}
