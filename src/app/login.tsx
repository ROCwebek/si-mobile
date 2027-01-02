import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { LoginForm } from "@/components/auth/LoginForm";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import type { LoginInput } from "@/types/auth";

// Opened from the screens visitors can use. Both a successful login and
// "Fortsæt uden at logge ind" return to the screen that opened it.
export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { signIn } = useSession();
  // Set by reset-password.tsx when it sends the user back here
  const { passwordReset } = useLocalSearchParams<{ passwordReset?: string }>();

  async function handleSubmit(input: LoginInput): Promise<string | null> {
    const failure = await signIn(input);

    if (!failure) {
      leave();
      return null;
    }

    return failure.error;
  }

  function leave() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  return (
    <AuthScreen title="Log ind">
      {passwordReset === "success" && (
        <Notice>Din adgangskode er ændret. Log ind med den nye adgangskode.</Notice>
      )}

      <LoginForm onSubmit={handleSubmit} />

      <Link href="/forgot-password" asChild>
        <Button variant="link">Glemt adgangskode?</Button>
      </Link>

      <View style={[styles.signUp, { borderColor: theme.backgroundSelected }]}>
        <ThemedText themeColor="textSecondary">
          Ny her? Opret en konto for at bedømme og gemme film.
        </ThemedText>

        <Link href="/create-account" asChild>
          <Button variant="secondary">Opret konto</Button>
        </Link>
      </View>

      <Button variant="link" onPress={leave}>
        Fortsæt uden at logge ind
      </Button>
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
