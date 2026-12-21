import { ConnectionError } from "@/lib/api/client";
import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from "@/lib/api/watchlist";
import type { WatchlistEntry } from "@/types/watchlist";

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

const entry: WatchlistEntry = {
  user_fk: "33333333-3333-4333-8333-333333333333",
  movie_fk: movieId,
  added_at: "2026-12-21T10:00:00.000Z",
  movie: {
    movie_pk: movieId,
    title: "Blade Runner",
    release_year: 1982,
    description: null,
    runtime_minutes: 117,
    poster_url: null,
    genres: [],
  },
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("gets the watchlist from /api/watchlist with the Bearer token", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [entry]));

  expect(await getWatchlist(accessToken)).toEqual([entry]);
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/watchlist",
    expect.objectContaining({
      headers: { Authorization: "Bearer token" },
    }),
  );
});

test("returns an empty watchlist as data", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, []));

  expect(await getWatchlist(accessToken)).toEqual([]);
});

test("throws an ApiError with status 401 when the token is rejected", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { statusCode: 401 }));

  await expect(getWatchlist(accessToken)).rejects.toMatchObject({
    name: "ApiError",
    status: 401,
  });
});

test("lets a ConnectionError through when the server can't be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("Network request failed"));

  await expect(getWatchlist(accessToken)).rejects.toBeInstanceOf(
    ConnectionError,
  );
});

test("posts the movie id as JSON and doesn't read the empty response", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 201 }));

  await expect(addToWatchlist(accessToken, movieId)).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/watchlist",
    expect.objectContaining({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer token",
      },
      body: JSON.stringify({ movie_id: movieId }),
    }),
  );
});

test("throws an ApiError with status 404 when the movie to add doesn't exist", async () => {
  fetchMock.mockResolvedValue(jsonResponse(404, { statusCode: 404 }));

  await expect(addToWatchlist(accessToken, movieId)).rejects.toMatchObject({
    name: "ApiError",
    status: 404,
  });
});

test("deletes /api/watchlist/:movieId and accepts the empty 204", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

  await expect(
    removeFromWatchlist(accessToken, movieId),
  ).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/watchlist/${movieId}`,
    expect.objectContaining({
      method: "DELETE",
      headers: { Authorization: "Bearer token" },
    }),
  );
});

test("throws an ApiError with status 404 when the movie isn't on the watchlist", async () => {
  fetchMock.mockResolvedValue(jsonResponse(404, { statusCode: 404 }));

  await expect(
    removeFromWatchlist(accessToken, movieId),
  ).rejects.toMatchObject({ name: "ApiError", status: 404 });
});
