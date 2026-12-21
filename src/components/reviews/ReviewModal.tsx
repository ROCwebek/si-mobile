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
import { createReview, updateMyReview } from "@/lib/api/reviews";
import type { Movie } from "@/types/movie";
import type { Review } from "@/types/review";

import { StarRating } from "./StarRating";

type ReviewModalProps = {
  movie: Pick<Movie, "movie_pk" | "title">;
  accessToken: string;
  existing?: Review;
  onClose: () => void;
  onRefresh: () => void;
};

export function ReviewModal({ movie, accessToken, existing, onClose, onRefresh }: ReviewModalProps) {
  const theme = useTheme();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [review, setReview] = useState(existing?.review ?? "");
  const [saving, setSaving] = useState(false);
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

  async function save() {
    if (!rating || saving) return;
    setSaving(true);
    setError("");

    try {
      const submit = existing ? updateMyReview : createReview;
      await submit(accessToken, movie.movie_pk, { rating, review: review.trim() });
    } catch (reason) {
      setSaving(false);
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
    <Modal transparent animationType="fade" onRequestClose={saving ? undefined : onClose}>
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
                  disabled={saving}
                  onPress={onClose}
                >
                  <ThemedText type="subtitle">×</ThemedText>
                </Pressable>
              </View>
              <ThemedText themeColor="textSecondary">{movie.title}</ThemedText>
              <View>
                <ThemedText>Din bedømmelse</ThemedText>
                <StarRating value={rating} onChange={setRating} disabled={saving} />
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
                editable={!saving}
              />
              {error !== "" && <ErrorMessage variant="banner">{error}</ErrorMessage>}
              {saving && <ActivityIndicator color={theme.primary} accessibilityLabel="Gemmer" />}
              <Button disabled={!rating} isLoading={saving} onPress={save}>
                {existing ? "Gem ændringer" : "Gem bedømmelse"}
              </Button>
              <Button variant="link" disabled={saving} onPress={onClose}>Annuller</Button>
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
  panel: { width: "100%", maxWidth: 480, padding: Spacing.three, gap: Spacing.three, borderRadius: 16 },
  header: { flexDirection: "row", alignItems: "center" },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
