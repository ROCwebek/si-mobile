import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ReactNode } from "react";

import { ThemedText } from "@/components/themed-text";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type AuthScreenProps = {
  title: string;
  description?: string;
  // Shown above the title
  icon?: ReactNode;
  children: ReactNode;
};

// Shared layout for the screens before login (log ind, opret konto, glemt
// adgangskode...). They are full-screen routes without header or tabs, so the
// layout owns all four safe-area edges.
export function AuthScreen({ title, description, icon, children }: AuthScreenProps) {
  const theme = useTheme();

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
          {icon}
          <ThemedText role="heading" style={styles.heading}>
            {title}
          </ThemedText>
          {description && (
            <ThemedText themeColor="textSecondary" style={styles.description}>
              {description}
            </ThemedText>
          )}
          {children}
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
  description: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: 400,
  },
});
