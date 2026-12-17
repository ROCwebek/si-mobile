import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoginForm } from "@/components/auth/LoginForm";
import { ThemedText } from "@/components/themed-text";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";

// Full-screen route without header or tabs, so it owns all four safe-area edges.
// After a successful login, Stack.Protected in _layout.tsx leaves this screen.
export default function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useSession();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText style={[styles.brand, { color: theme.primary }]}>
            SeenIt
          </ThemedText>
          <ThemedText role="heading" style={styles.heading}>
            Log ind
          </ThemedText>
          <LoginForm onSubmit={signIn} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: Spacing.four,
    padding: Spacing.four,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
  },
  brand: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 700,
  },
  heading: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: 700,
  },
});
