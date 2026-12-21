import { getLoglist } from "@/lib/api/loglist";
import type { LoglistReview } from "@/types/review";

// A fake fetch, so the tests never reach a real server
const fetchMock = jest.spyOn(globalThis, "fetch");

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const entry: LoglistReview = {
  movie_fk: "11111111-1111-4111-8111-111111111111",
  rating: 4,
  review: "En rigtig god film.",
  created_at: "2026-12-21T10:00:00.000Z",
  updated_at: "2026-12-21T10:00:00.000Z",
  movie: { title: "Blade Runner", release_year: 1982, poster_url: null },
};

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("gets the loglist from /api/loglist with the Bearer token", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, [entry]));

  expect(await getLoglist("token")).toEqual([entry]);
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/loglist",
    expect.objectContaining({
      headers: { Authorization: "Bearer token" },
    }),
  );
});

test("returns an empty loglist as data", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, []));

  expect(await getLoglist("token")).toEqual([]);
});

test("throws an ApiError with status 401 when the token is rejected", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { statusCode: 401 }));

  await expect(getLoglist("token")).rejects.toMatchObject({
    name: "ApiError",
    status: 401,
  });
});
