import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DeleteAccountModal } from "@/components/account/DeleteAccountModal";
import { LoginPrompt } from "@/components/auth/LoginPrompt";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { Spacing } from "@/constants/theme";
import { useSession } from "@/hooks/use-session";
import { useTheme } from "@/hooks/use-theme";
import type { SessionUser } from "@/types/auth";

export default function AccountScreen() {
  const theme = useTheme();
  const { session, signOut } = useSession();

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="subtitle" accessibilityRole="header">
          Min konto
        </ThemedText>
        {session ? (
          <Account
            key={session.user.user_pk}
            user={session.user}
            accessToken={session.accessToken}
            signOut={signOut}
          />
        ) : (
          <LoginPrompt
            title="Du er ikke logget ind"
            description="Log ind eller opret en konto for at se dine oplysninger."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type AccountProps = {
  user: SessionUser;
  accessToken: string;
  signOut: () => Promise<void>;
};

function Account({ user, accessToken, signOut }: AccountProps) {
  const theme = useTheme();
  const [showDelete, setShowDelete] = useState(false);
  const cardStyle = [styles.card, { backgroundColor: theme.backgroundElement }];

  async function handleDeleted() {
    setShowDelete(false);
    await signOut();
    Alert.alert("Din konto er slettet");
  }

  return (
    <>
      <View style={cardStyle}>
        <View>
          <ThemedText type="small" themeColor="textSecondary">Navn</ThemedText>
          <ThemedText>{user.user_name}</ThemedText>
        </View>
        <View>
          <ThemedText type="small" themeColor="textSecondary">E-mail</ThemedText>
          <ThemedText>{user.user_email}</ThemedText>
        </View>
      </View>

      <View style={[cardStyle, styles.dangerCard, { borderColor: theme.danger }]}>
        <ThemedText accessibilityRole="header" style={styles.cardTitle}>
          Slet konto
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Dit navn og din e-mail fjernes, og dine anmeldelser og din watchlist
          slettes. Det kan ikke fortrydes.
        </ThemedText>
        <Button variant="dangerOutline" onPress={() => setShowDelete(true)}>
          Slet min konto
        </Button>
      </View>

      <Button variant="secondary" onPress={signOut}>
        Log ud
      </Button>

      {showDelete && (
        <DeleteAccountModal
          accessToken={accessToken}
          onClose={() => setShowDelete(false)}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.three },
  card: { gap: Spacing.three, padding: Spacing.three, borderRadius: 12 },
  dangerCard: { borderWidth: 1 },
  cardTitle: { fontSize: 20, lineHeight: 28, fontWeight: 700 },
});
