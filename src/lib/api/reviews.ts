import type {
  CreateReviewInput,
  MyReview,
  Review,
  UpdateReviewInput,
} from "@/types/review";

import { ApiError, apiFetch } from "./client";

// Public. There is no GET for the user's own review: find it in this list by
// comparing user_pk with the logged-in user's.
export async function getMovieReviews(movieId: string): Promise<Review[]> {
  const response = await apiFetch(`movies/${movieId}/reviews`);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Movie reviews request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// A user has at most one review per movie, so a second one gives ApiError
// status 409. The backend also removes the movie from the user's watchlist and
// adds it to the loglist, but this function doesn't refresh either of them.
export async function createReview(
  accessToken: string,
  movieId: string,
  input: CreateReviewInput,
): Promise<MyReview> {
  const response = await apiFetch(`movies/${movieId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Create review request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// Send one or both fields. Rejects with ApiError status 404 when the user
// hasn't reviewed the movie.
export async function updateMyReview(
  accessToken: string,
  movieId: string,
  input: UpdateReviewInput,
): Promise<MyReview> {
  const response = await apiFetch(`movies/${movieId}/reviews/my-review`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Update review request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// 204 without a body. Rejects with ApiError status 404 when the user hasn't
// reviewed the movie.
export async function deleteMyReview(
  accessToken: string,
  movieId: string,
): Promise<void> {
  const response = await apiFetch(`movies/${movieId}/reviews/my-review`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Delete review request failed (HTTP ${response.status}).`,
    );
  }
}
