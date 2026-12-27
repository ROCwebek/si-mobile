import type { Movie } from "@/types/movie";

import { apiRequest, ConnectionError } from "./client";

// Public
export async function getMovies(): Promise<Movie[]> {
  const response = await apiRequest("movies");

  return response.json();
}

// Public. Rejects with ApiError status 404 when the movie doesn't exist.
export async function getMovie(movieId: string): Promise<Movie> {
  const endpoint = `movies/${movieId}`;
  // Retry a dropped connection once, without repeating a full timeout.
  const response = await apiRequest(endpoint).catch((error: unknown) => {
    if (!(error instanceof ConnectionError) || error.timedOut) {
      throw error;
    }
    return apiRequest(endpoint);
  });

  return response.json();
}
