import { useState } from "react";
import { Link, Redirect, useLocalSearchParams, useRouter } from "expo-router";

import { AuthScreen } from "@/components/auth/AuthScreen";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Notice } from "@/components/ui/Notice";
import { requestPasswordReset, resetPassword } from "@/lib/api/auth";

// Step 2 of forgot password: the code from the email and the new password.
// The email comes from step 1 as a route param.
export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();

  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [isResending, setIsResending] = useState(false);

  // Opened without going through step 1, e.g. from a saved link on web
  if (!email) {
    return <Redirect href="/forgot-password" />;
  }

  // Arrow functions, so TypeScript keeps knowing that email is a string here
  const handleSubmit = async (input: {
    code: string;
    password: string;
  }): Promise<string | null> => {
    const result = await resetPassword({ email, ...input });

    if (!result.ok) {
      return result.error;
    }

    // Back to the login screen that is already in the stack, with a message
    router.dismissTo({ pathname: "/login", params: { passwordReset: "success" } });

    return null;
  };

  // A new code replaces the old one, e.g. after 15 minutes or 5 wrong tries
  const handleResend = async () => {
    setResendMessage("");
    setResendError("");
    setIsResending(true);

    try {
      const result = await requestPasswordReset(email);

      if (result.ok) {
        setResendMessage(
          "Hvis e-mailen har en konto, har vi sendt en ny kode. Du kan få en ny kode én gang i minuttet.",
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
      title="Vælg ny adgangskode"
      description={`Hvis ${email} har en konto, har vi sendt en kode på 6 cifre. Koden virker i 15 minutter.`}
    >
      {resendMessage !== "" && <Notice>{resendMessage}</Notice>}
      {resendError !== "" && (
        <ErrorMessage variant="banner">{resendError}</ErrorMessage>
      )}

      <ResetPasswordForm onSubmit={handleSubmit} />

      <Button variant="link" onPress={handleResend} isLoading={isResending}>
        Send en ny kode
      </Button>

      <Link href="/login" dismissTo asChild>
        <Button variant="link">Tilbage til log ind</Button>
      </Link>
    </AuthScreen>
  );
}
