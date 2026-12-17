import { login } from "@/lib/api/auth";

// A fake fetch, so the tests never reach a real server
const fetchMock = jest.spyOn(globalThis, "fetch");

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const input = { email: "navn@mail.dk", password: "hemmelig" };

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://api.example.test/";
  fetchMock.mockReset();
});

test("posts the email and password as JSON to /api/auth/login", async () => {
  const data = {
    access_token: "token",
    user: { user_pk: "1", user_name: "navn", user_email: "navn@mail.dk" },
  };
  fetchMock.mockResolvedValue(jsonResponse(200, data));

  const result = await login(input);

  expect(result).toEqual({ ok: true, data });
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/auth/login",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
});

test("returns the backend's message for wrong credentials (401)", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(401, { message: "Ugyldige loginoplysninger", statusCode: 401 }),
  );

  expect(await login(input)).toEqual({
    ok: false,
    error: "Ugyldige loginoplysninger",
  });
});

test("joins the backend's validation messages (400)", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, {
      message: ["email must be an email", "password should not be empty"],
      statusCode: 400,
    }),
  );

  expect(await login(input)).toEqual({
    ok: false,
    error: "email must be an email, password should not be empty",
  });
});

test("returns a general error when the server fails (500)", async () => {
  fetchMock.mockResolvedValue(jsonResponse(500, { statusCode: 500 }));

  expect(await login(input)).toEqual({
    ok: false,
    error: "Noget gik galt. Prøv igen senere.",
  });
});

test("returns a connection error when the server can't be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("Network request failed"));

  expect(await login(input)).toEqual({
    ok: false,
    error: "Kunne ikke få forbindelse til serveren. Prøv igen.",
  });
});

test("throws instead of hiding a missing EXPO_PUBLIC_API_URL", async () => {
  delete process.env.EXPO_PUBLIC_API_URL;

  await expect(login(input)).rejects.toThrow("EXPO_PUBLIC_API_URL is not configured");
  expect(fetchMock).not.toHaveBeenCalled();
});
