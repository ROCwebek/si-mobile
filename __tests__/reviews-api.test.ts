import { ConnectionError } from "@/lib/api/client";
import {
  createReview,
  deleteMyReview,
  getMovieReviews,
  updateMyReview,
} from "@/lib/api/reviews";
import type { MyReview, Review } from "@/types/review";

// A fake fetch, so the tests never reach a real server
const fetchMock = jest.spyOn(globalThis, "fetch");

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const accessToken = "token";
const movieId = "11111111-1111-4111-8111-111111111111";

const review: Review = {
  user_pk: "33333333-3333-4333-8333-333333333333",
  user_name: "Oscar",
  rating: 4,
  review: "En rigtig god film.",
  created_at: "2026-12-21T10:00:00.000Z",
};

const myReview: MyReview = {
  movie_fk: movieId,
  rating: 4,
  review: "En rigtig god film.",
  created_at: "2026-12-21T10:00:00.000Z",
  updated_at: "2026-12-21T10:00:00.000Z",
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("gets a movie's reviews from /api/movies/:movieId/reviews without a token", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [review]));

  expect(await getMovieReviews(movieId)).toEqual([review]);
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/movies/${movieId}/reviews`,
    expect.anything(),
  );
  expect(fetchMock.mock.calls[0]?.[1]?.headers).not.toHaveProperty(
    "Authorization",
  );
});

test("returns a movie without reviews as an empty list", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, []));

  expect(await getMovieReviews(movieId)).toEqual([]);
});

test("throws an ApiError with status 404 when the movie's reviews can't be found", async () => {
  fetchMock.mockResolvedValue(jsonResponse(404, { statusCode: 404 }));

  await expect(getMovieReviews(movieId)).rejects.toMatchObject({
    name: "ApiError",
    status: 404,
  });
});

test("lets a ConnectionError through when the server can't be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("Network request failed"));

  await expect(getMovieReviews(movieId)).rejects.toBeInstanceOf(
    ConnectionError,
  );
});

test("posts the rating and review and returns the created review", async () => {
  const input = { rating: 4, review: "En rigtig god film." };
  fetchMock.mockResolvedValue(jsonResponse(201, myReview));

  expect(await createReview(accessToken, movieId, input)).toEqual(myReview);
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/movies/${movieId}/reviews`,
    expect.objectContaining({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer token",
      },
      body: JSON.stringify(input),
    }),
  );
});

test("throws an ApiError with status 409 when the movie is already reviewed", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(409, {
      message: "Du har allerede anmeldt denne film",
      statusCode: 409,
    }),
  );

  await expect(
    createReview(accessToken, movieId, { rating: 4, review: "" }),
  ).rejects.toMatchObject({ name: "ApiError", status: 409 });
});

test("patches only the fields it is given and returns the updated review", async () => {
  const updated = { ...myReview, rating: 5 };
  fetchMock.mockResolvedValue(jsonResponse(200, updated));

  expect(await updateMyReview(accessToken, movieId, { rating: 5 })).toEqual(
    updated,
  );
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/movies/${movieId}/reviews/my-review`,
    expect.objectContaining({
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer token",
      },
      body: JSON.stringify({ rating: 5 }),
    }),
  );
});

test("throws an ApiError with status 404 when there is no review to update", async () => {
  fetchMock.mockResolvedValue(jsonResponse(404, { statusCode: 404 }));

  await expect(
    updateMyReview(accessToken, movieId, { review: "Ny tekst" }),
  ).rejects.toMatchObject({ name: "ApiError", status: 404 });
});

test("deletes the user's own review and accepts the empty 204", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

  await expect(deleteMyReview(accessToken, movieId)).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/movies/${movieId}/reviews/my-review`,
    expect.objectContaining({
      method: "DELETE",
      headers: { Authorization: "Bearer token" },
    }),
  );
});

test("throws an ApiError with status 401 when the token is rejected", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { statusCode: 401 }));

  await expect(deleteMyReview(accessToken, movieId)).rejects.toMatchObject({
    name: "ApiError",
    status: 401,
  });
});
