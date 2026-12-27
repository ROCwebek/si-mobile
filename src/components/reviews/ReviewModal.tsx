import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  type TextInputInstance,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ApiError } from "@/lib/api/client";
import { createReview, deleteMyReview, updateMyReview } from "@/lib/api/reviews";
import type { Movie } from "@/types/movie";
import type { Review } from "@/types/review";

import { StarRating } from "./StarRating";

type ReviewModalProps = {
  movie: Pick<Movie, "movie_pk" | "title">;
  accessToken: string;
  existing?: Pick<Review, "rating" | "review">;
  onClose: () => void;
  onRefresh: () => void;
};

export function ReviewModal({ movie, accessToken, existing, onClose, onRefresh }: ReviewModalProps) {
  const theme = useTheme();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [review, setReview] = useState(existing?.review ?? "");
  const [pending, setPending] = useState<"save" | "delete" | null>(null);
  const busy = pending !== null;
  const [error, setError] = useState("");
  const scrollView = useRef<ScrollViewInstance>(null);
  const input = useRef<TextInputInstance>(null);
  const scrollY = useRef(0);

  useEffect(() => {
    if (Platform.OS !== "ios") return;

    // Let iOS adjust the insets first, then reveal any part of the multiline
    // field still hidden below the caret.
    const subscription = Keyboard.addListener("keyboardDidShow", ({ endCoordinates }) => {
      if (!input.current?.isFocused()) return;

      input.current.measureInWindow((_x, y, _width, height) => {
        const overlap = y + height + Spacing.three - endCoordinates.screenY;
        if (overlap > 0) {
          scrollView.current?.scrollTo({ y: scrollY.current + overlap, animated: true });
        }
      });
    });

    return () => subscription.remove();
  }, []);

  function confirmDelete() {
    if (!existing || busy) return;
    Keyboard.dismiss();
    Alert.alert(
      "Slet bedømmelse?",
      `Dine stjerner og din anmeldelse af “${movie.title}” slettes permanent.`,
      [
        { text: "Annuller", style: "cancel" },
        { text: "Slet", style: "destructive", onPress: removeReview },
      ],
    );
  }

  async function removeReview() {
    setPending("delete");
    setError("");
    try {
      await deleteMyReview(accessToken, movie.movie_pk);
    } catch (reason) {
      setPending(null);
      if (reason instanceof ApiError && reason.status === 404) {
        onRefresh();
        return;
      }
      setError(
        reason instanceof ApiError && reason.status === 401
          ? "Dit login er udløbet. Log ind igen for at slette."
          : "Bedømmelsen kunne ikke slettes. Prøv igen.",
      );
      return;
    }
    onRefresh();
  }

  async function save() {
    if (!rating || busy) return;
    setPending("save");
    setError("");

    try {
      const submit = existing ? updateMyReview : createReview;
      await submit(accessToken, movie.movie_pk, { rating, review: review.trim() });
    } catch (reason) {
      setPending(null);
      if (reason instanceof ApiError) {
        if (reason.status === 409 || reason.status === 404) {
          Alert.alert(
            "Bedømmelsen kunne ikke gemmes",
            reason.status === 409
              ? "Du har allerede bedømt filmen. Vælg Rediger bedømmelse for at ændre den."
              : "Filmen eller bedømmelsen findes ikke længere.",
          );
          onRefresh();
          return;
        }
        if (reason.status === 401) {
          setError("Dit login er udløbet. Log ind igen for at gemme.");
          return;
        }
      }
      setError("Bedømmelsen kunne ikke gemmes. Prøv igen.");
      return;
    }

    onRefresh();
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={busy ? undefined : onClose}>
      <SafeAreaView style={styles.backdrop}>
        <KeyboardAvoidingView style={styles.fill} enabled={Platform.OS === "android"} behavior="height">
          <ScrollView
            ref={scrollView}
            onScroll={(event) => {
              scrollY.current = event.nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={16}
            contentContainerStyle={styles.center}
            automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.panel, { backgroundColor: theme.background }]}>
              <View style={styles.header}>
                <ThemedText type="subtitle" accessibilityRole="header" style={styles.fill}>
                  {existing ? "Rediger bedømmelse" : "Bedøm film"}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Luk"
                  style={styles.close}
                  disabled={busy}
                  onPress={onClose}
                >
                  <ThemedText type="subtitle">×</ThemedText>
                </Pressable>
              </View>
              <ThemedText themeColor="textSecondary">{movie.title}</ThemedText>
              <View>
                <ThemedText>Din bedømmelse</ThemedText>
                <StarRating value={rating} onChange={setRating} disabled={busy} />
              </View>
              <InputField
                ref={input}
                label="Din anmeldelse (valgfri)"
                placeholder="Skriv din anmeldelse her…"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={review}
                onChangeText={setReview}
                editable={!busy}
              />
              {error !== "" && <ErrorMessage variant="banner">{error}</ErrorMessage>}
              {busy && (
                <ActivityIndicator
                  color={theme.primary}
                  accessibilityLabel={pending === "delete" ? "Sletter" : "Gemmer"}
                />
              )}
              <Button disabled={!rating || busy} isLoading={pending === "save"} onPress={save}>
                {existing ? "Gem ændringer" : "Gem bedømmelse"}
              </Button>
              <View style={styles.actions}>
                <Button variant="link" disabled={busy} onPress={onClose}>Annuller</Button>
                {existing && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={confirmDelete}
                    style={styles.deleteAction}
                  >
                    <ThemedText themeColor="danger">Slet bedømmelse</ThemedText>
                  </Pressable>
                )}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: Spacing.two },
  deleteAction: { minHeight: 44, justifyContent: "center", paddingHorizontal: Spacing.two },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  fill: { flex: 1 },
  center: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: Spacing.three },
  panel: { width: "100%", maxWidth: 480, padding: Spacing.three, gap: Spacing.three, borderRadius: 16 },
  header: { flexDirection: "row", alignItems: "center" },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
