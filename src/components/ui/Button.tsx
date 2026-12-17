import { Pressable, StyleSheet, Text } from "react-native";
import type { PressableProps } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

// primary: the screen's main action. link: underlined text, e.g. "Glemt adgangskode?"
const containerStyles = StyleSheet.create({
  primary: {
    minHeight: 56,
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
  // Shows the button as busy and blocks presses while a request is running
  isLoading?: boolean;
};

export function Button({
  children,
  variant = "primary",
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
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        containerStyles[variant],
        isPrimary && { backgroundColor: theme.primary },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
      {...props}
    >
      <Text
        style={[
          labelStyles[variant],
          { color: isPrimary ? theme.onPrimary : theme.link },
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
