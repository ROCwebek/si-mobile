import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { TextInputInstance } from "react-native";

import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import { validateNewPassword } from "@/lib/validation";

type ResetPasswordFormProps = {
  // Resolves with an error message from the server, or null when the password is saved
  onSubmit: (input: { code: string; password: string }) => Promise<string | null>;
};

type Values = {
  code: string;
  password: string;
  confirmPassword: string;
};

type FieldName = keyof Values;

type FieldErrors = Partial<Record<FieldName, string>>;

// The code and password rules match the backend's ResetPasswordDto
function validateField(name: FieldName, values: Values): string {
  switch (name) {
    case "code":
      return /^\d{6}$/.test(values.code) ? "" : "Koden skal være 6 cifre";
    case "password":
      return validateNewPassword(values.password);
    case "confirmPassword":
      if (!values.confirmPassword) {
        return "Gentag din nye adgangskode";
      }

      return values.confirmPassword === values.password
        ? ""
        : "Adgangskoderne er ikke ens";
  }
}

export function ResetPasswordForm({ onSubmit }: ResetPasswordFormProps) {
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmPasswordRef = useRef<TextInputInstance>(null);

  const [values, setValues] = useState<Values>({
    code: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [isPending, setIsPending] = useState(false);

  function validate(name: FieldName, nextValues: Values) {
    setFieldErrors((errors) => ({
      ...errors,
      [name]: validateField(name, nextValues),
    }));
  }

  // Like LoginForm: check a field when the user leaves it, and once it has an
  // error, again on every keystroke
  function handleChange(name: FieldName, value: string) {
    const nextValues = { ...values, [name]: value };

    setValues(nextValues);
    setServerError("");

    if (fieldErrors[name]) {
      validate(name, nextValues);
    }

    // "Adgangskoderne er ikke ens" can also be fixed in the first password field
    if (name === "password" && fieldErrors.confirmPassword) {
      validate("confirmPassword", nextValues);
    }
  }

  async function handleSubmit() {
    const errors: FieldErrors = {
      code: validateField("code", values),
      password: validateField("password", values),
      confirmPassword: validateField("confirmPassword", values),
    };

    setFieldErrors(errors);

    if (errors.code || errors.password || errors.confirmPassword) {
      return;
    }

    setServerError("");
    setIsPending(true);

    try {
      const error = await onSubmit({
        code: values.code,
        password: values.password,
      });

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

      <InputField
        label="Kode fra e-mailen"
        placeholder="6 cifre"
        value={values.code}
        // Keeps only digits, so a pasted "123 456" still works
        onChangeText={(value) =>
          handleChange("code", value.replace(/\D/g, "").slice(0, 6))
        }
        onBlur={() => validate("code", values)}
        error={fieldErrors.code}
        invalid={serverError !== ""}
        required
        keyboardType="number-pad"
        // Lets iOS suggest the code above the keyboard when the email arrives in Mail
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />

      <InputField
        ref={passwordRef}
        label="Ny adgangskode"
        placeholder="Mindst 8 tegn"
        value={values.password}
        onChangeText={(value) => handleChange("password", value)}
        onBlur={() => validate("password", values)}
        error={fieldErrors.password}
        required
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        // Lets the phone's password manager suggest a strong password
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
      />

      <InputField
        ref={confirmPasswordRef}
        label="Gentag adgangskode"
        placeholder="Skriv den igen"
        value={values.confirmPassword}
        onChangeText={(value) => handleChange("confirmPassword", value)}
        onBlur={() => validate("confirmPassword", values)}
        error={fieldErrors.confirmPassword}
        required
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />

      <Button onPress={handleSubmit} isLoading={isPending}>
        {isPending ? "Gemmer..." : "Gem ny adgangskode"}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
});
