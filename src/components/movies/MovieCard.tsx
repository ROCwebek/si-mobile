import { Link } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { MovieRating, formatRating } from "@/components/reviews/MovieRating";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Movie, MovieDetails } from "@/types/movie";

import { MoviePoster } from "./MoviePoster";

type MovieCardProps = {
  movie: Movie | MovieDetails;
};

export function MovieCard({ movie }: MovieCardProps) {
  const theme = useTheme();
  const genres = movie.genres.map((genre) => genre.name).join(", ");
  const ratedMovie = "average_rating" in movie ? movie : null;

  return (
    <Link
      href={{
        pathname: "/movies/[movieId]",
        params: { movieId: movie.movie_pk },
      }}
      asChild
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={ratedMovie ? `${movie.title}, ${formatRating(ratedMovie, false)}` : movie.title}
        // Link asChild (Slot) warns about style arrays, so flatten it
        style={StyleSheet.flatten([
          styles.card,
          { backgroundColor: theme.backgroundElement },
        ])}
      >
        <MoviePoster movie={movie} style={styles.poster} />

        <View style={styles.details}>
          <ThemedText type="smallBold" numberOfLines={2}>
            {movie.title}
          </ThemedText>
          {ratedMovie && <MovieRating movie={ratedMovie} showCount={false} />}
          <ThemedText type="small" themeColor="textSecondary">
            {movie.release_year}
          </ThemedText>
          {genres !== "" && (
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
              {genres}
            </ThemedText>
          )}
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: Spacing.three,
    padding: Spacing.two,
    borderRadius: 12,
  },
  poster: { width: 80 },
  details: {
    flex: 1,
    gap: Spacing.one,
    justifyContent: "center",
  },
});
