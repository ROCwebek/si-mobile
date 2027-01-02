import type { Genre } from "./genre";

export type MovieDetails = {
  movie_pk: string;
  title: string;
  release_year: number;
  description: string | null;
  runtime_minutes: number | null;
  poster_url: string | null;
  // [] for a movie without genres
  genres: Genre[];
};

export type Movie = MovieDetails & {
  average_rating: number | null;
  review_count: number;
};
