import type { WatchlistEntry } from "@/types/watchlist";

import { ApiError, apiFetch } from "./client";

// The watchlist belongs to the user in the token, so no user id is sent.
// 401 means the token is missing or invalid.
export async function getWatchlist(
  accessToken: string,
): Promise<WatchlistEntry[]> {
  const response = await apiFetch("watchlist", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Watchlist request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// Adding a movie that is already on the list changes nothing, so it is safe to
// repeat. The response has no body, so it isn't read.
export async function addToWatchlist(
  accessToken: string,
  movieId: string,
): Promise<void> {
  const response = await apiFetch("watchlist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ movie_id: movieId }),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Add to watchlist request failed (HTTP ${response.status}).`,
    );
  }
}

// 204 without a body. Rejects with ApiError status 404 when the movie isn't on
// the list.
export async function removeFromWatchlist(
  accessToken: string,
  movieId: string,
): Promise<void> {
  const response = await apiFetch(`watchlist/${movieId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Remove from watchlist request failed (HTTP ${response.status}).`,
    );
  }
}
