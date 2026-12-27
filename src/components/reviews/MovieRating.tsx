import { ThemedText } from "@/components/themed-text";
import type { Movie } from "@/types/movie";

type MovieRatingProps = {
  movie: Movie;
  showCount?: boolean;
};

export function formatRating(movie: Movie, showCount = true) {
  if (movie.average_rating == null) {
    return "Ingen bedømmelser endnu";
  }

  const score = `${movie.average_rating.toFixed(1).replace(".", ",")} / 5`;
  if (!showCount) return score;

  const label = movie.review_count === 1 ? "anmeldelse" : "anmeldelser";
  return `${score} (${movie.review_count} ${label})`;
}

export function MovieRating({ movie, showCount = true }: MovieRatingProps) {
  const label = formatRating(movie, showCount);
  const stars = Math.round(movie.average_rating ?? 0);

  return (
    <ThemedText type="small" themeColor="textSecondary" accessibilityLabel={label}>
      {movie.average_rating != null && (
        <ThemedText type="small" themeColor="link">
          {"★".repeat(stars)}{"☆".repeat(5 - stars)}{"  "}
        </ThemedText>
      )}
      {label}
    </ThemedText>
  );
}
