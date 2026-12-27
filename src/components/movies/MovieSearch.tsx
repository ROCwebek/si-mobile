import { useState } from "react";
import type { ReactElement } from "react";

import { InputField } from "@/components/ui/InputField";
import type { Movie } from "@/types/movie";

import { MovieList } from "./MovieList";

type MovieSearchProps = {
  movies: Movie[];
  header: ReactElement;
};

export function MovieSearch({ movies, header }: MovieSearchProps) {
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
            placeholder="Søg efter film"
            value={searchInput}
            onChangeText={setSearchInput}
            autoCorrect={false}
            returnKeyType="search"
          />
        </>
      }
    />
  );
}
