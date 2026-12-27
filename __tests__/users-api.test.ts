import { deleteMyProfile, getMyProfile } from "@/lib/api/users";

// A fake fetch, so the tests never reach a real server
const fetchMock = jest.spyOn(globalThis, "fetch");

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const accessToken = "token";

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("still gets the profile from /api/users/my-profile with the Bearer token", async () => {
  const user = {
    user_pk: "1",
    user_name: "Oscar",
    user_email: "oscar@example.com",
    role: "user",
    created_at: "2026-12-21T10:00:00.000Z",
    verified_at: null,
  };
  fetchMock.mockResolvedValue(jsonResponse(200, user));

  expect(await getMyProfile(accessToken)).toEqual(user);
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/users/my-profile",
    expect.objectContaining({
      headers: { Authorization: "Bearer token" },
    }),
  );
});

test("deletes the user's own account and accepts the empty 204", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

  await expect(deleteMyProfile(accessToken, "password123")).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/users/my-profile",
    expect.objectContaining({
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer token",
      },
      body: JSON.stringify({ password: "password123" }),
    }),
  );
});

test("throws an ApiError with status 401 when the token is rejected", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { statusCode: 401 }));

  await expect(deleteMyProfile(accessToken, "password123")).rejects.toMatchObject({
    name: "ApiError",
    status: 401,
  });
});

test("throws an ApiError with status 403 when the password is wrong", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(403, { message: "Adgangskoden er forkert", statusCode: 403 }),
  );

  await expect(deleteMyProfile(accessToken, "forkert")).rejects.toMatchObject({
    name: "ApiError",
    status: 403,
  });
});
