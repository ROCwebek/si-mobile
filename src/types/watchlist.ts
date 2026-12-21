import type { Movie } from "./movie";

// One movie on the logged-in user's watchlist, newest first
export type WatchlistEntry = {
  user_fk: string;
  movie_fk: string;
  added_at: string;
  movie: Movie;
};
