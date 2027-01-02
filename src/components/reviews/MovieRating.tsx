import { ThemedText } from "@/components/themed-text";
import type { Movie } from "@/types/movie";

type MovieRatingProps = {
  movie: Movie;
  showCount?: boolean;
};

// For screen readers, which can't see the stars, so it says "ud af 5"
export function formatRating(movie: Movie, showCount = true) {
  return getRatingText(movie, showCount, " ud af 5");
}

function getRatingText(movie: Movie, showCount: boolean, scale = "") {
  if (movie.average_rating == null) {
    return "Ingen bedømmelser endnu";
  }

  const score = `${movie.average_rating.toFixed(1).replace(".", ",")}${scale}`;
  if (!showCount) return score;

  const label = movie.review_count === 1 ? "anmeldelse" : "anmeldelser";
  return `${score} (${movie.review_count} ${label})`;
}

export function MovieRating({ movie, showCount = true }: MovieRatingProps) {
  const stars = Math.round(movie.average_rating ?? 0);

  return (
    <ThemedText type="small" themeColor="textSecondary" accessibilityLabel={formatRating(movie, showCount)}>
      {movie.average_rating != null && (
        <ThemedText type="small" themeColor="link">
          {"★".repeat(stars)}{"☆".repeat(5 - stars)}{"  "}
        </ThemedText>
      )}
      {getRatingText(movie, showCount)}
    </ThemedText>
  );
}
