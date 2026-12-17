import type { LoginInput, LoginResponse } from "@/types/auth";

import { apiFetch } from "./client";

type ErrorResponse = {
  message: string | string[];
};

type LoginResult =
  | { ok: true; data: LoginResponse }
  | { ok: false; error: string };

export async function login(input: LoginInput): Promise<LoginResult> {
  let response: Response;

  try {
    response = await apiFetch("auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
  } catch (error) {
    // fetch rejects with a TypeError when the server can't be reached (no
    // network, wrong address, backend not running) and an AbortError on timeout.
    // Anything else, e.g. a missing EXPO_PUBLIC_API_URL, is a bug to show as is.
    if (
      error instanceof TypeError ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      return {
        ok: false,
        error: "Kunne ikke få forbindelse til serveren. Prøv igen.",
      };
    }

    throw error;
  }

  if (response.status === 400 || response.status === 401) {
    const body: ErrorResponse = await response.json();

    return {
      ok: false,
      error: Array.isArray(body.message)
        ? body.message.join(", ")
        : body.message,
    };
  }

  if (!response.ok) {
    return { ok: false, error: "Noget gik galt. Prøv igen senere." };
  }

  return { ok: true, data: await response.json() };
}
