import type { Movie } from "@/types/movie";

import { ApiError, apiFetch } from "./client";

// Public. A search term filters on the movie title; without one, all movies.
export async function getMovies(search?: string): Promise<Movie[]> {
  const term = search?.trim();
  const endpoint = term ? `movies?search=${encodeURIComponent(term)}` : "movies";
  const response = await apiFetch(endpoint);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Movies request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// Public. Rejects with ApiError status 404 when the movie doesn't exist.
export async function getMovie(movieId: string): Promise<Movie> {
  const response = await apiFetch(`movies/${movieId}`);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Movie request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}
