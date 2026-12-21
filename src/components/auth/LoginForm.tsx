import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { ReactNode } from "react";
import type { TextInputInstance } from "react-native";

import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import { validateEmail } from "@/lib/validation";
import type { LoginInput } from "@/types/auth";

type LoginFormProps = {
  // Resolves with an error message from the server, or null on success
  onSubmit: (input: LoginInput) => Promise<string | null>;
  // Shown under the server's error, e.g. "Send nyt link", and gone with it
  errorAction?: ReactNode;
};

type FieldName = "email" | "password";

type FieldErrors = Partial<Record<FieldName, string>>;

// Same rules and messages as si-web's login form, so the backend's LoginDto
// (IsEmail, IsNotEmpty) only rejects what slips past these checks
function validateField(name: FieldName, value: string): string {
  if (name === "email") {
    return validateEmail(value);
  }

  return value ? "" : "Indtast din adgangskode";
}

export function LoginForm({ onSubmit, errorAction }: LoginFormProps) {
  const passwordRef = useRef<TextInputInstance>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [isPending, setIsPending] = useState(false);

  // Like si-web: check a field when the user leaves it...
  function validate(name: FieldName, value: string) {
    setFieldErrors((errors) => ({ ...errors, [name]: validateField(name, value) }));
  }

  // ...and once it has an error, check it again on every keystroke, so the
  // error disappears as soon as the value is valid
  function handleChange(name: FieldName, value: string) {
    if (name === "email") {
      setEmail(value);
    } else {
      setPassword(value);
    }

    setServerError("");

    if (fieldErrors[name]) {
      validate(name, value);
    }
  }

  async function handleSubmit() {
    const errors: FieldErrors = {
      email: validateField("email", email),
      password: validateField("password", password),
    };

    setFieldErrors(errors);

    // Only send the request when the frontend validation passes
    if (errors.email || errors.password) {
      return;
    }

    setServerError("");
    setIsPending(true);

    try {
      const error = await onSubmit({ email: email.trim(), password });

      if (error) {
        setServerError(error);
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
      {serverError !== "" && errorAction}

      <InputField
        label="E-mail"
        placeholder="din@email.dk"
        value={email}
        onChangeText={(value) => handleChange("email", value)}
        onBlur={() => validate("email", email)}
        error={fieldErrors.email}
        invalid={serverError !== ""}
        required
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />

      <InputField
        ref={passwordRef}
        label="Adgangskode"
        placeholder="Din adgangskode"
        value={password}
        onChangeText={(value) => handleChange("password", value)}
        onBlur={() => validate("password", password)}
        error={fieldErrors.password}
        invalid={serverError !== ""}
        required
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />

      <Button onPress={handleSubmit} isLoading={isPending}>
        {isPending ? "Logger ind..." : "Log ind"}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
});
