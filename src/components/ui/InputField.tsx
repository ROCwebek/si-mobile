import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { Ref } from "react";
import type {
  StyleProp,
  TextInputInstance,
  TextInputProps,
  ViewStyle,
} from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { ErrorMessage } from "./ErrorMessage";

type InputFieldProps = Omit<TextInputProps, "style"> & {
  label: string;
  placeholder: string;
  error?: string;
  // Red border without a message under the field, e.g. when the server rejects the login
  invalid?: boolean;
  required?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputInstance>;
};

export function InputField({
  label,
  placeholder,
  error,
  invalid,
  required,
  style,
  onFocus,
  onBlur,
  ...props
}: InputFieldProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const isInvalid = invalid || Boolean(error);

  const borderColor = isInvalid
    ? theme.danger
    : isFocused
      ? theme.primary
      : theme.border;

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.label, { color: theme.text }]}>
        {label}
        {required && <Text aria-hidden> *</Text>}
      </Text>

      <TextInput
        accessibilityLabel={required ? `${label}, påkrævet` : label}
        // React Native has no aria-describedby, so the screen reader hears the error as a hint
        accessibilityHint={error}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.inputBackground,
            borderColor,
          },
        ]}
        {...props}
      />

      {Boolean(error) && <ErrorMessage>{error}</ErrorMessage>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  label: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
  },
  input: {
    minHeight: 56,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    fontSize: 18,
  },
});
