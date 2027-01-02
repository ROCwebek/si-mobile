import { StyleSheet, Text } from "react-native";
import type { ReactNode } from "react";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type NoticeProps = {
  children: ReactNode;
};

// Box with a status message, e.g. "Din adgangskode er ændret". Same shape as
// ErrorMessage's banner, but neutral colors and read out politely.
export function Notice({ children }: NoticeProps) {
  const theme = useTheme();

  return (
    <Text
      role="status"
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        { color: theme.text, backgroundColor: theme.backgroundElement },
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  notice: {
    fontSize: 16,
    lineHeight: 24,
    padding: Spacing.three,
    borderRadius: 12,
    overflow: "hidden",
  },
});
