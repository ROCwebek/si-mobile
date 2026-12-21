import type { ReactElement } from "react";
import { FlatList, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import type { Movie } from "@/types/movie";

import { MovieCard } from "./MovieCard";

type MovieListProps = {
  movies: Movie[];
  header: ReactElement;
};

export function MovieList({ movies, header }: MovieListProps) {
  return (
    <FlatList
      data={movies}
      keyExtractor={(movie) => movie.movie_pk}
      renderItem={({ item }) => <MovieCard movie={item} />}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={header}
      ListEmptyComponent={
        <ThemedText>Der blev ikke fundet nogen film.</ThemedText>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
});
