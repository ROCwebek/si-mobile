import type { LoglistReview } from "@/types/review";

import { ApiError, apiFetch } from "./client";

// The logged-in user's own reviews, with the movie's title, year and poster.
// Edit or delete an entry with updateMyReview and deleteMyReview, using its
// movie_fk.
export async function getLoglist(
  accessToken: string,
): Promise<LoglistReview[]> {
  const response = await apiFetch("loglist", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Loglist request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}
