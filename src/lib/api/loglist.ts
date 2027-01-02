import type { LoglistReview } from "@/types/review";

import { apiRequest } from "./client";

// The logged-in user's own reviews, with the movie's title, year and poster.
// Edit or delete an entry with updateMyReview and deleteMyReview, using its
// movie_fk.
export async function getLoglist(
  accessToken: string,
): Promise<LoglistReview[]> {
  const response = await apiRequest("loglist", { accessToken });

  return response.json();
}
