import { StyleSheet, Text } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type ToastProps = {
  message: string;
};

// Short message on top of the screen. Shown and hidden by useToast.
export function Toast({ message }: ToastProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      // The toast never blocks what is under it
      pointerEvents="none"
      style={[styles.position, { top: insets.top + Spacing.two }]}
    >
      <Text
        role="status"
        accessibilityLiveRegion="polite"
        style={[
          styles.toast,
          { color: theme.onPrimary, backgroundColor: theme.primary },
        ]}
      >
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  position: {
    position: "absolute",
    left: Spacing.three,
    right: Spacing.three,
    alignItems: "center",
  },
  toast: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 600,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: 12,
    overflow: "hidden",
  },
});
