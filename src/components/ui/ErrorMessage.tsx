import { StyleSheet, Text } from "react-native";
import type { ReactNode } from "react";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

const variantStyles = StyleSheet.create({
  // Under a field
  inline: {
    fontSize: 14,
    lineHeight: 20,
  },
  // Box above a form, e.g. when the server rejects the login
  banner: {
    fontSize: 16,
    lineHeight: 24,
    padding: Spacing.three,
    borderRadius: 12,
    overflow: "hidden",
  },
});

type Variant = keyof typeof variantStyles;

type ErrorMessageProps = {
  children: ReactNode;
  variant?: Variant;
};

export function ErrorMessage({ children, variant = "inline" }: ErrorMessageProps) {
  const theme = useTheme();
  const colors =
    variant === "banner"
      ? { color: theme.dangerText, backgroundColor: theme.dangerBackground }
      : { color: theme.danger };

  return (
    <Text
      role="alert"
      accessibilityLiveRegion="polite"
      style={[variantStyles[variant], colors]}
    >
      {children}
    </Text>
  );
}
