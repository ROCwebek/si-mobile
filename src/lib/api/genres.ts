import type { Genre } from "@/types/genre";

import { ApiError, apiFetch } from "./client";

// Public. The genres are a fixed list that the backend seeds.
export async function getGenres(): Promise<Genre[]> {
  const response = await apiFetch("genres");

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Genres request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// Public. Rejects with ApiError status 404 when the genre doesn't exist.
export async function getGenre(genreId: string): Promise<Genre> {
  const response = await apiFetch(`genres/${genreId}`);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Genre request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}
