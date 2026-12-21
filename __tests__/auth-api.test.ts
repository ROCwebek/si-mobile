import {
  createUser,
  login,
  requestPasswordReset,
  resendVerification,
  resetPassword,
} from "@/lib/api/auth";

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

// On a phone, Expo's fetch rejects with its own FetchError, which is neither a
// TypeError nor named AbortError
test("returns a connection error when Expo's fetch times out", async () => {
  fetchMock.mockRejectedValue(
    new Error("fetch failed: Fetch request has been canceled"),
  );

  expect(await requestPasswordReset("navn@mail.dk")).toEqual({
    ok: false,
    error: "Kunne ikke få forbindelse til serveren. Prøv igen.",
  });
});

test("throws instead of hiding a missing EXPO_PUBLIC_API_URL", async () => {
  delete process.env.EXPO_PUBLIC_API_URL;

  await expect(login(input)).rejects.toThrow("EXPO_PUBLIC_API_URL is not configured");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("returns the backend's message when the email isn't verified (403)", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(403, {
      message: "Bekræft din e-mail, før du logger ind",
      statusCode: 403,
    }),
  );

  expect(await login(input)).toEqual({
    ok: false,
    error: "Bekræft din e-mail, før du logger ind",
    isUnverified: true,
  });
});

test("returns a Danish message when the backend rate limits (429)", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(429, { message: "ThrottlerException: Too Many Requests", statusCode: 429 }),
  );

  expect(await login(input)).toEqual({
    ok: false,
    error: "For mange forsøg. Vent lidt, og prøv igen.",
  });
});

test("requests a reset code at /api/auth/forgot-password", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(200, { message: "Hvis e-mailen har en konto, har vi sendt en kode." }),
  );

  expect(await requestPasswordReset("navn@mail.dk")).toEqual({ ok: true });
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/auth/forgot-password",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ email: "navn@mail.dk" }),
    }),
  );
});

test("resets the password with the code (204)", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
  const resetInput = { email: "navn@mail.dk", code: "123456", password: "nykode1234" };

  expect(await resetPassword(resetInput)).toEqual({ ok: true });
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/auth/reset-password",
    expect.objectContaining({ body: JSON.stringify(resetInput) }),
  );
});

test("returns the backend's message for a wrong or expired code (400)", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, { message: "Koden er forkert eller udløbet", statusCode: 400 }),
  );

  expect(
    await resetPassword({ email: "navn@mail.dk", code: "000000", password: "nykode1234" }),
  ).toEqual({ ok: false, error: "Koden er forkert eller udløbet" });
});

const newUser = {
  user_name: "Navn",
  user_email: "navn@mail.dk",
  user_password: "hemmelig",
};

test("creates a user at /api/users (201)", async () => {
  // The backend answers with plain text, not JSON
  fetchMock.mockResolvedValue(
    new Response("User created succesfully", { status: 201 }),
  );

  expect(await createUser(newUser)).toEqual({ ok: true });
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/users",
    expect.objectContaining({ method: "POST", body: JSON.stringify(newUser) }),
  );
});

test.each([
  [409, "Email er allerede i brug", "user_email", "E-mailen er allerede i brug"],
  [409, "Brugernavnet er allerede taget", "user_name", "Navnet er allerede taget"],
  [400, ["user_email must be an email"], "user_email", "Indtast en gyldig e-mailadresse"],
])("tells which field the backend rejected (%i %s)", async (status, message, field, error) => {
  fetchMock.mockResolvedValue(jsonResponse(status, { message, statusCode: status }));

  expect(await createUser(newUser)).toEqual({ ok: false, field, error });
});

test("keeps an unknown sign-up error without a field", async () => {
  fetchMock.mockResolvedValue(jsonResponse(500, { statusCode: 500 }));

  expect(await createUser(newUser)).toEqual({
    ok: false,
    error: "Noget gik galt. Prøv igen senere.",
  });
});

test("requests a new link at /api/auth/resend-verification", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, { message: "ok" }));

  expect(await resendVerification("navn@mail.dk")).toEqual({ ok: true });
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.test/api/auth/resend-verification",
    expect.objectContaining({ body: JSON.stringify({ email: "navn@mail.dk" }) }),
  );
});
