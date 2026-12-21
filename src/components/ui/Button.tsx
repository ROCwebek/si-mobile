import { Pressable, StyleSheet, Text } from "react-native";
import type { PressableProps } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

// primary: the screen's main action. secondary: outlined, e.g. "Send link igen".
// link: underlined text, e.g. "Glemt adgangskode?"
const containerStyles = StyleSheet.create({
  primary: {
    minHeight: 56,
    borderRadius: 12,
    paddingHorizontal: Spacing.four,
  },
  secondary: {
    minHeight: 56,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.four,
  },
  link: {
    // Keeps a comfortable touch target around the text
    minHeight: 44,
    paddingHorizontal: Spacing.two,
    alignSelf: "center",
  },
});

const labelStyles = StyleSheet.create({
  primary: {
    fontSize: 18,
    fontWeight: 700,
  },
  secondary: {
    fontSize: 18,
    fontWeight: 700,
  },
  link: {
    fontSize: 16,
    fontWeight: 600,
    textDecorationLine: "underline",
  },
});

type Variant = keyof typeof containerStyles;

type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  children: string;
  variant?: Variant;
  compact?: boolean;
  selected?: boolean;
  // Shows the button as busy and blocks presses while a request is running
  isLoading?: boolean;
};

export function Button({
  children,
  variant = "primary",
  compact = false,
  selected,
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = Boolean(disabled) || isLoading;
  const isPrimary = variant === "primary";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading, selected }}
      disabled={isDisabled}
      {...props}
      // After props, because <Link asChild> passes an empty style that would
      // replace this one
      style={({ pressed }) => [
        styles.button,
        containerStyles[variant],
        compact && styles.compact,
        isPrimary && { backgroundColor: theme.primary },
        variant === "secondary" && { borderColor: theme.link },
        variant === "secondary" && selected && {
          backgroundColor: theme.primaryBackground,
        },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          labelStyles[variant],
          compact && styles.compactLabel,
          { color: isPrimary ? theme.onPrimary : theme.link },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compact: {
    paddingHorizontal: Spacing.two,
  },
  compactLabel: {
    fontSize: 16,
    textAlign: "center",
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});
