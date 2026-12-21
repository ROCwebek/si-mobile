import type { Genre } from "./genre";

export type Movie = {
  movie_pk: string;
  title: string;
  release_year: number;
  description: string | null;
  runtime_minutes: number | null;
  poster_url: string | null;
  // [] for a movie without genres
  genres: Genre[];
};
