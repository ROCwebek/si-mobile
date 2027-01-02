import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ApiError } from "@/lib/api/client";
import { deleteMyProfile } from "@/lib/api/users";

type DeleteAccountModalProps = {
  accessToken: string;
  onClose: () => void;
  onDeleted: () => void;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Dit login er udløbet. Log ud, og log ind igen.";
      case 403:
        return "Adgangskoden er forkert";
      case 429:
        return "For mange forsøg. Vent lidt, og prøv igen.";
    }
  }

  return "Kontoen kunne ikke slettes. Prøv igen.";
}

export function DeleteAccountModal({ accessToken, onClose, onDeleted }: DeleteAccountModalProps) {
  const theme = useTheme();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleDelete() {
    if (isPending) return;

    if (!password) {
      setError("Indtast din adgangskode");
      return;
    }

    setError("");
    setIsPending(true);

    try {
      await deleteMyProfile(accessToken, password);
    } catch (reason) {
      setError(getErrorMessage(reason));
      setIsPending(false);
      return;
    }

    onDeleted();
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={isPending ? undefined : onClose}>
      <SafeAreaView style={styles.backdrop}>
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.center}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.panel, { backgroundColor: theme.background }]}>
              <ThemedText accessibilityRole="header" style={styles.title}>
                Slet din konto?
              </ThemedText>
              <ThemedText themeColor="textSecondary">
                Det kan ikke fortrydes. Skriv din adgangskode for at bekræfte.
              </ThemedText>
              <InputField
                label="Adgangskode"
                placeholder="Din adgangskode"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError("");
                }}
                error={error}
                editable={!isPending}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
              />
              <Button variant="danger" isLoading={isPending} onPress={handleDelete}>
                {isPending ? "Sletter konto..." : "Slet konto"}
              </Button>
              <Button variant="secondary" disabled={isPending} onPress={onClose}>
                Annuller
              </Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  fill: { flex: 1 },
  center: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: Spacing.three },
  panel: { width: "100%", maxWidth: 480, padding: Spacing.four, gap: Spacing.three, borderRadius: 16 },
  title: { fontSize: 24, lineHeight: 32, fontWeight: 700 },
});
