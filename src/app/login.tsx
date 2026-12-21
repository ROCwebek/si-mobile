import { useState } from "react";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { LoginForm } from "@/components/auth/LoginForm";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Notice } from "@/components/ui/Notice";
import { Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import { resendVerification } from "@/lib/api/auth";
import type { LoginInput } from "@/types/auth";

// After a successful login, Stack.Protected in _layout.tsx leaves this screen
export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signIn } = useSession();
  // Set by reset-password.tsx when it sends the user back here
  const { passwordReset } = useLocalSearchParams<{ passwordReset?: string }>();

  // The email of the last login, when it was rejected for not being verified
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [resendError, setResendError] = useState("");
  const [isResending, setIsResending] = useState(false);

  async function handleSubmit(input: LoginInput): Promise<string | null> {
    setUnverifiedEmail("");
    setResendError("");

    const failure = await signIn(input);

    if (failure?.isUnverified) {
      setUnverifiedEmail(input.email);
    }

    return failure?.error ?? null;
  }

  // The first link may have expired, or the user left the app before using it
  async function handleResend() {
    setResendError("");
    setIsResending(true);

    try {
      const result = await resendVerification(unverifiedEmail);

      if (result.ok) {
        router.push({
          pathname: "/verify-email",
          params: { email: unverifiedEmail },
        });
      } else {
        setResendError(result.error);
      }
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthScreen title="Log ind">
      {passwordReset === "success" && (
        <Notice>Din adgangskode er ændret. Log ind med den nye adgangskode.</Notice>
      )}

      <LoginForm
        onSubmit={handleSubmit}
        errorAction={
          unverifiedEmail !== "" && (
            <>
              {resendError !== "" && <ErrorMessage>{resendError}</ErrorMessage>}
              <Button
                variant="secondary"
                onPress={handleResend}
                isLoading={isResending}
              >
                {isResending ? "Sender link..." : "Send nyt link"}
              </Button>
            </>
          )
        }
      />

      <Link href="/forgot-password" asChild>
        <Button variant="link">Glemt adgangskode?</Button>
      </Link>

      <View style={[styles.signUp, { borderColor: theme.backgroundSelected }]}>
        <ThemedText themeColor="textSecondary">
          Ny her? Opret en konto og bekræft din e-mail for at bedømme og gemme
          film.
        </ThemedText>

        <Link href="/create-account" asChild>
          <Button variant="secondary">Opret konto</Button>
        </Link>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  signUp: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderWidth: 1,
    borderRadius: 12,
  },
});
