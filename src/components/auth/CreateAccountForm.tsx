import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { TextInputInstance } from "react-native";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import { validateEmail, validateNewPassword } from "@/lib/validation";
import type { CreateUserFailure, CreateUserInput } from "@/types/user";

type CreateAccountFormProps = {
  // Resolves with why the server rejected it, or null when the account is created
  onSubmit: (input: CreateUserInput) => Promise<CreateUserFailure | null>;
};

// The backend's field names, so its errors can be shown under the right field
type Values = CreateUserInput & {
  hasConsented: boolean;
};

type FieldName = keyof Values;

type FieldErrors = Partial<Record<FieldName, string>>;

// The name, email and password rules match the backend's CreateUserDto. The
// consent is only checked here: the backend doesn't store it.
function validateField(name: FieldName, values: Values): string {
  switch (name) {
    case "user_name": {
      const { length } = values.user_name.trim();

      return length >= 2 && length <= 20
        ? ""
        : "Navnet skal være mellem 2 og 20 tegn";
    }
    case "user_email":
      return validateEmail(values.user_email);
    case "user_password":
      return validateNewPassword(values.user_password);
    case "hasConsented":
      return values.hasConsented
        ? ""
        : "Du skal acceptere privatlivspolitikken for at oprette en konto";
  }
}

export function CreateAccountForm({ onSubmit }: CreateAccountFormProps) {
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const [values, setValues] = useState<Values>({
    user_name: "",
    user_email: "",
    user_password: "",
    hasConsented: false,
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
  function handleChange<Name extends FieldName>(name: Name, value: Values[Name]) {
    const nextValues = { ...values, [name]: value };

    setValues(nextValues);
    setServerError("");

    if (fieldErrors[name]) {
      validate(name, nextValues);
    }
  }

  // Keeps an error that is already shown. handleChange removes it, and only the
  // server knows if a taken name or email is still wrong.
  function handleBlur(name: FieldName) {
    if (!fieldErrors[name]) {
      validate(name, values);
    }
  }

  async function handleSubmit() {
    const errors: FieldErrors = {
      user_name: validateField("user_name", values),
      user_email: validateField("user_email", values),
      user_password: validateField("user_password", values),
      hasConsented: validateField("hasConsented", values),
    };

    setFieldErrors(errors);

    if (Object.values(errors).some((error) => error !== "")) {
      return;
    }

    setServerError("");
    setIsPending(true);

    try {
      const failure = await onSubmit({
        user_name: values.user_name.trim(),
        user_email: values.user_email.trim(),
        user_password: values.user_password,
      });

      if (failure?.field) {
        setFieldErrors({ ...errors, [failure.field]: failure.error });
      } else if (failure) {
        setServerError(failure.error);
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
        label="Navn"
        placeholder="Maks. 20 tegn"
        value={values.user_name}
        onChangeText={(value) => handleChange("user_name", value)}
        onBlur={() => handleBlur("user_name")}
        error={fieldErrors.user_name}
        required
        autoCorrect={false}
        autoComplete="nickname"
        textContentType="nickname"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />

      <InputField
        ref={emailRef}
        label="E-mail"
        placeholder="din@email.dk"
        value={values.user_email}
        onChangeText={(value) => handleChange("user_email", value)}
        onBlur={() => handleBlur("user_email")}
        error={fieldErrors.user_email}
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
        placeholder="Mindst 8 tegn"
        value={values.user_password}
        onChangeText={(value) => handleChange("user_password", value)}
        onBlur={() => handleBlur("user_password")}
        error={fieldErrors.user_password}
        required
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        // Lets the phone's password manager suggest a strong password
        autoComplete="new-password"
        textContentType="newPassword"
        // Closes the keyboard, since the checkbox comes next
        returnKeyType="done"
      />

      <Checkbox
        label="Jeg accepterer privatlivspolitikken og at SeenIt gemmer mine data."
        checked={values.hasConsented}
        onChange={(checked) => handleChange("hasConsented", checked)}
        error={fieldErrors.hasConsented}
      />

      <Button onPress={handleSubmit} isLoading={isPending}>
        {isPending ? "Opretter konto..." : "Opret konto"}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
});
