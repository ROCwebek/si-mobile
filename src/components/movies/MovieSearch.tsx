import { useState } from "react";
import type { ReactElement } from "react";
import { StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { InputField } from "@/components/ui/InputField";
import { Spacing } from "@/constants/theme";
import type { Movie } from "@/types/movie";

import { MovieList } from "./MovieList";

type MovieSearchProps = {
  movies: Movie[];
  header: ReactElement;
  // Shown under the search field
  hint?: string;
};

export function MovieSearch({ movies, header, hint }: MovieSearchProps) {
  const [searchInput, setSearchInput] = useState("");
  const query = searchInput.trim().toLowerCase();
  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(query),
  );

  return (
    <MovieList
      movies={filteredMovies}
      header={
        <>
          {header}
          <InputField
            label="Søg efter film"
            placeholder="Søg efter titel, fx Matrix"
            value={searchInput}
            onChangeText={setSearchInput}
            autoCorrect={false}
            returnKeyType="search"
          />
          {hint !== undefined && (
            <ThemedText themeColor="textSecondary" style={styles.hint}>
              {hint}
            </ThemedText>
          )}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  hint: {
    paddingVertical: Spacing.two,
  },
});
