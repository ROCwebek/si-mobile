import type { WatchlistEntry } from "@/types/watchlist";

import { apiRequest } from "./client";

// The watchlist belongs to the user in the token, so no user id is sent.
// 401 means the token is missing or invalid.
export async function getWatchlist(
  accessToken: string,
): Promise<WatchlistEntry[]> {
  const response = await apiRequest("watchlist", { accessToken });

  return response.json();
}

// Adding a movie that is already on the list changes nothing, so it is safe to
// repeat. The response has no body, so it isn't read.
export async function addToWatchlist(
  accessToken: string,
  movieId: string,
): Promise<void> {
  await apiRequest("watchlist", {
    method: "POST",
    accessToken,
    body: { movie_id: movieId },
  });
}

// 204 without a body. Rejects with ApiError status 404 when the movie isn't on
// the list.
export async function removeFromWatchlist(
  accessToken: string,
  movieId: string,
): Promise<void> {
  await apiRequest(`watchlist/${movieId}`, { method: "DELETE", accessToken });
}
