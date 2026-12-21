import { useState } from "react";
import { Link, Redirect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Notice } from "@/components/ui/Notice";
import { useTheme } from "@/hooks/use-theme";
import { resendVerification } from "@/lib/api/auth";

// Step 2 of sign up: the user opens the link from the email in the browser,
// where the backend shows the result, and then logs in here.
// The email comes as a route param from step 1, or from login.tsx when the user
// asked for a new link there.
export default function VerifyEmailScreen() {
  const theme = useTheme();
  const { email } = useLocalSearchParams<{ email?: string }>();

  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [isResending, setIsResending] = useState(false);

  // Opened without going through step 1, e.g. from a saved link on web
  if (!email) {
    return <Redirect href="/create-account" />;
  }

  // Arrow function, so TypeScript keeps knowing that email is a string here
  const handleResend = async () => {
    setResendMessage("");
    setResendError("");
    setIsResending(true);

    try {
      const result = await resendVerification(email);

      if (result.ok) {
        // The backend sends nothing when the email is already verified
        setResendMessage(
          "Hvis din e-mail ikke allerede er bekræftet, har vi sendt et nyt link. Brug linket i den nyeste mail.",
        );
      } else {
        setResendError(result.error);
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthScreen
      icon={
        <View style={[styles.icon, { backgroundColor: theme.primaryBackground }]}>
          <SymbolView
            name={{ ios: "envelope", android: "mail", web: "mail" }}
            size={48}
            tintColor={theme.link}
          />
        </View>
      }
      title="Tjek din e-mail"
      description="Vi har sendt et bekræftelseslink til din e-mail. Klik på linket for at aktivere din konto, før du logger ind."
    >
      <ThemedText themeColor="textSecondary">
        Linket kan kun bruges én gang.
      </ThemedText>

      {resendMessage !== "" && <Notice>{resendMessage}</Notice>}
      {resendError !== "" && (
        <ErrorMessage variant="banner">{resendError}</ErrorMessage>
      )}

      <Button variant="secondary" onPress={handleResend} isLoading={isResending}>
        {isResending ? "Sender link..." : "Send link igen"}
      </Button>

      <Link href="/login" dismissTo asChild>
        <Button variant="link">Tilbage til log ind</Button>
      </Link>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: "center",
    justifyContent: "center",
  },
});
