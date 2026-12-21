import { getGenre, getGenres } from "@/lib/api/genres";
import type { Genre } from "@/types/genre";

// A fake fetch, so the tests never reach a real server
const fetchMock = jest.spyOn(globalThis, "fetch");

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const genre: Genre = {
  genre_pk: "22222222-2222-4222-8222-222222222222",
  name: "Sci-Fi",
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("gets all genres from /api/genres", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [genre]));

  expect(await getGenres()).toEqual([genre]);
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/genres",
    expect.anything(),
  );
});

test("throws an ApiError with the status when the genre list fails (500)", async () => {
  fetchMock.mockResolvedValue(jsonResponse(500, { statusCode: 500 }));

  await expect(getGenres()).rejects.toMatchObject({
    name: "ApiError",
    status: 500,
  });
});

test("gets one genre from /api/genres/:genreId", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, genre));

  expect(await getGenre(genre.genre_pk)).toEqual(genre);
  expect(fetchMock).toHaveBeenCalledWith(
    `https://api.example.test/api/genres/${genre.genre_pk}`,
    expect.anything(),
  );
});

test("throws an ApiError with status 404 when the genre doesn't exist", async () => {
  fetchMock.mockResolvedValue(jsonResponse(404, { statusCode: 404 }));

  await expect(getGenre(genre.genre_pk)).rejects.toMatchObject({
    name: "ApiError",
    status: 404,
  });
});
