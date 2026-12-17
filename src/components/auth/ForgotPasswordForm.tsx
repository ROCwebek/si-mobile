import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import { validateEmail } from "@/lib/validation";

type ForgotPasswordFormProps = {
  // Resolves with an error message from the server, or null when the request went through
  onSubmit: (email: string) => Promise<string | null>;
};

export function ForgotPasswordForm({ onSubmit }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isPending, setIsPending] = useState(false);

  // Like LoginForm: check the field when the user leaves it, and once it has
  // an error, again on every keystroke
  function handleChange(value: string) {
    setEmail(value);
    setServerError("");

    if (emailError) {
      setEmailError(validateEmail(value));
    }
  }

  async function handleSubmit() {
    const error = validateEmail(email);

    setEmailError(error);

    if (error) {
      return;
    }

    setServerError("");
    setIsPending(true);

    try {
      const result = await onSubmit(email.trim());

      if (result) {
        setServerError(result);
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <View style={styles.form}>
      {serverError !== "" && (
        <ErrorMessage variant="banner">{serverError}</ErrorMessage>
      )}

      <InputField
        label="E-mail"
        placeholder="din@email.dk"
        value={email}
        onChangeText={handleChange}
        onBlur={() => setEmailError(validateEmail(email))}
        error={emailError}
        required
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={handleSubmit}
      />

      <Button onPress={handleSubmit} isLoading={isPending}>
        {isPending ? "Sender kode..." : "Send kode"}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
});
