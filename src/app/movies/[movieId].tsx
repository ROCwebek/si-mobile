import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MovieRating } from "@/components/reviews/MovieRating";
import { MovieReviews } from "@/components/reviews/MovieReviews";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ApiError, ConnectionError } from "@/lib/api/client";
import { getMovie } from "@/lib/api/movies";
import type { Movie } from "@/types/movie";

type MovieState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "success"; movie: Movie };

function getErrorMessage(error: unknown): string {
  if (error instanceof ConnectionError) {
    return "Kunne ikke få kontakt til serveren. Tjek din forbindelse og prøv igen.";
  }

  return "Filmen kunne ikke hentes. Prøv igen.";
}

export default function MovieDetailsScreen() {
  const theme = useTheme();
  const { movieId } = useLocalSearchParams<{ movieId: string }>();
  const [state, setState] = useState<MovieState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  useEffect(() => {
    let ignore = false;

    getMovie(movieId)
      .then((movie) => {
        if (!ignore) {
          setState({ status: "success", movie });
        }
      })
      .catch((error: unknown) => {
        if (ignore) {
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          setState({ status: "not-found" });
        } else {
          setState({ status: "error", message: getErrorMessage(error) });
        }
      });

    return () => {
      ignore = true;
    };
  }, [movieId, attempt]);

  // The native header (see src/app/_layout.tsx) owns the top edge
  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      {state.status === "loading" && (
        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={theme.primary}
            accessibilityLabel="Henter film"
          />
        </View>
      )}

      {state.status === "not-found" && (
        <View style={styles.centered}>
          <ErrorMessage variant="banner">Filmen blev ikke fundet.</ErrorMessage>
        </View>
      )}

      {state.status === "error" && (
        <View style={styles.centered}>
          <ErrorMessage variant="banner">{state.message}</ErrorMessage>
          <Button onPress={retry}>Prøv igen</Button>
        </View>
      )}

      {state.status === "success" && <MovieDetails movie={state.movie} />}
    </SafeAreaView>
  );
}

function MovieDetails({ movie }: { movie: Movie }) {
  const theme = useTheme();
  const genres = movie.genres.map((genre) => genre.name).join(", ");
  const meta =
    movie.runtime_minutes === null
      ? `${movie.release_year}`
      : `${movie.release_year} · ${movie.runtime_minutes} min`;

  return (
    <ScrollView contentContainerStyle={styles.content}>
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
          <ThemedText type="small" themeColor="textSecondary">
            Ingen plakat
          </ThemedText>
        </View>
      )}

      <View style={styles.details}>
        <ThemedText type="subtitle" accessibilityRole="header">
          {movie.title}
        </ThemedText>
        <MovieRating movie={movie} />
        <ThemedText themeColor="textSecondary">{meta}</ThemedText>
        {genres !== "" && (
          <ThemedText type="small" themeColor="textSecondary">
            {genres}
          </ThemedText>
        )}
        <ThemedText>{movie.description ?? "Ingen beskrivelse tilgængelig."}</ThemedText>
      </View>
      <MovieReviews key={movie.movie_pk} movieId={movie.movie_pk} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    gap: Spacing.three,
    padding: Spacing.three,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
  poster: {
    width: "60%",
    aspectRatio: 2 / 3,
    alignSelf: "center",
    borderRadius: 12,
  },
  missingPoster: {
    alignItems: "center",
    justifyContent: "center",
  },
  details: {
    gap: Spacing.two,
  },
});
