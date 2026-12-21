import { ConnectionError } from "@/lib/api/client";
import { getMovie, getMovies } from "@/lib/api/movies";
import type { Movie } from "@/types/movie";

// A fake fetch, so the tests never reach a real server
const fetchMock = jest.spyOn(globalThis, "fetch");

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const movie: Movie = {
  average_rating: 4.5,
  review_count: 2,
  movie_pk: "11111111-1111-4111-8111-111111111111",
  title: "Blade Runner",
  release_year: 1982,
  description: null,
  runtime_minutes: 117,
  poster_url: null,
  genres: [{ genre_pk: "22222222-2222-4222-8222-222222222222", name: "Sci-Fi" }],
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("gets all movies from /api/movies without a search term", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [movie]));

  expect(await getMovies()).toEqual([movie]);
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/movies",
    expect.anything(),
  );
});

test("leaves out the search query when the term is blank", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [movie]));

  await getMovies("   ");

  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/movies",
    expect.anything(),
  );
});

test("searches with a trimmed and encoded term", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [movie]));

  await getMovies(" blade runner&x=1 ");

  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/movies?search=blade%20runner%26x%3D1",
    expect.anything(),
  );
});

test("returns an empty list as data when nothing matches", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, []));

  expect(await getMovies("zzz")).toEqual([]);
});

test("throws an ApiError with the status when the movie list fails (500)", async () => {
  fetchMock.mockResolvedValue(jsonResponse(500, { statusCode: 500 }));

  await expect(getMovies()).rejects.toMatchObject({
    name: "ApiError",
    status: 500,
  });
});

test("lets a ConnectionError through when the server can't be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("Network request failed"));

  await expect(getMovies()).rejects.toBeInstanceOf(ConnectionError);
});

test("gets one movie from /api/movies/:movieId", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, movie));

  expect(await getMovie(movie.movie_pk)).toEqual(movie);
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/movies/${movie.movie_pk}`,
    expect.anything(),
  );
});

test("retries a dropped movie request once", async () => {
  fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"))
    .mockResolvedValueOnce(jsonResponse(200, movie));
  expect(await getMovie(movie.movie_pk)).toEqual(movie);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("stops after the second failed connection", async () => {
  fetchMock.mockRejectedValue(new TypeError("Network request failed"));
  await expect(getMovie(movie.movie_pk)).rejects.toBeInstanceOf(ConnectionError);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("throws an ApiError with status 404 when the movie doesn't exist", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(404, { message: "Ingen film blev fundet", statusCode: 404 }),
  );

  await expect(getMovie(movie.movie_pk)).rejects.toMatchObject({
    name: "ApiError",
    status: 404,
  });
});
