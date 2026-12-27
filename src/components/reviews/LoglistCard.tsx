import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { LoglistReview } from "@/types/review";

type LoglistCardProps = {
  entry: LoglistReview;
  onEdit: () => void;
};

export function LoglistCard({ entry, onEdit }: LoglistCardProps) {
  const theme = useTheme();
  const { movie, rating, review } = entry;

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <Link
        href={{
          pathname: "/movies/[movieId]",
          params: { movieId: entry.movie_fk },
        }}
        asChild
      >
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${movie.title}, din bedømmelse: ${rating} ud af 5 stjerner`}
          style={styles.movie}
        >
          {movie.poster_url ? (
            <Image
              source={{ uri: movie.poster_url }}
              alt={`Plakat for ${movie.title}`}
              contentFit="cover"
              style={styles.poster}
            />
          ) : (
            <View
              style={[
                styles.poster,
                styles.missingPoster,
                { backgroundColor: theme.backgroundSelected },
              ]}
            >
              <ThemedText type="small" themeColor="textSecondary" style={styles.missingPosterText}>
                Ingen plakat
              </ThemedText>
            </View>
          )}

          <View style={styles.details}>
            <ThemedText type="smallBold" numberOfLines={2}>
              {movie.title}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {movie.release_year}
            </ThemedText>
            <ThemedText themeColor="link">
              {"★".repeat(rating)}{"☆".repeat(5 - rating)}
            </ThemedText>
          </View>
        </Pressable>
      </Link>

      {/* The text is optional, so a review can be stars only */}
      {review !== "" && <ThemedText>{review}</ThemedText>}

      <Button
        variant="secondary"
        compact
        accessibilityLabel={`Rediger din anmeldelse af ${movie.title}`}
        onPress={onEdit}
      >
        Rediger
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 12,
  },
  movie: {
    flexDirection: "row",
    gap: Spacing.three,
  },
  poster: {
    width: 80,
    aspectRatio: 2 / 3,
    borderRadius: Spacing.two,
  },
  missingPoster: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.one,
  },
  missingPosterText: {
    textAlign: "center",
  },
  details: {
    flex: 1,
    gap: Spacing.one,
    justifyContent: "center",
  },
});
