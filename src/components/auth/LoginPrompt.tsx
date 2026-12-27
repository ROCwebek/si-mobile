import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type LoginPromptProps = {
  title: string;
  description: string;
};

// Shown to visitors in place of features that need an account. After login the
// user returns to the screen that showed it, see src/app/login.tsx.
export function LoginPrompt({ title, description }: LoginPromptProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.box, { backgroundColor: theme.primaryBackground }]}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        <ThemedText>{description}</ThemedText>
      </View>

      <View style={styles.actions}>
        <View style={styles.action}>
          <Link href="/login" asChild>
            <Button compact>Log ind</Button>
          </Link>
        </View>
        <View style={styles.action}>
          <Link href="/create-account" asChild>
            <Button variant="secondary" compact>
              Opret konto
            </Button>
          </Link>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
    marginVertical: Spacing.two,
  },
  box: {
    gap: Spacing.one,
    padding: Spacing.three,
    borderRadius: 12,
  },
  title: {
    fontWeight: 700,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  action: {
    flex: 1,
  },
});
