import { Pressable, StyleSheet, Text } from "react-native";
import type { PressableProps, ViewStyle } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

// primary: the screen's main action. secondary: outlined, e.g. "Send link igen".
// danger: confirms a deletion. dangerOutline: opens that confirmation.
// link: underlined text, e.g. "Glemt adgangskode?"
type Variant = "primary" | "secondary" | "danger" | "dangerOutline" | "link";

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
  const isLink = variant === "link";
  const variantStyles: Record<Variant, ViewStyle> = {
    primary: { backgroundColor: theme.primary },
    secondary: { borderWidth: 1, borderColor: theme.link },
    danger: { backgroundColor: theme.danger },
    dangerOutline: { borderWidth: 1, borderColor: theme.danger },
    link: {},
  };
  const labelColors: Record<Variant, string> = {
    primary: theme.onPrimary,
    secondary: theme.link,
    // White on dark red in light mode, black on light red in dark mode
    danger: theme.background,
    dangerOutline: theme.danger,
    link: theme.link,
  };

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
        isLink ? styles.link : styles.box,
        variantStyles[variant],
        compact && styles.compact,
        selected && { backgroundColor: theme.primaryBackground },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          isLink ? styles.linkLabel : styles.boxLabel,
          compact && styles.compactLabel,
          { color: labelColors[variant] },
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
  box: {
    minHeight: 56,
    borderRadius: 12,
    paddingHorizontal: Spacing.four,
  },
  boxLabel: {
    fontSize: 18,
    fontWeight: 700,
  },
  link: {
    // Keeps a comfortable touch target around the text
    minHeight: 44,
    paddingHorizontal: Spacing.two,
    alignSelf: "center",
  },
  linkLabel: {
    fontSize: 16,
    fontWeight: 600,
    textDecorationLine: "underline",
  },
  compact: {
    paddingHorizontal: Spacing.two,
  },
  compactLabel: {
    fontSize: 16,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});
