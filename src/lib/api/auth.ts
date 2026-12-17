import type {
  LoginInput,
  LoginResponse,
  ResetPasswordInput,
} from "@/types/auth";

import { apiFetch } from "./client";

type ErrorResponse = {
  message: string | string[];
};

type Failure = { ok: false; error: string };

type LoginResult = { ok: true; data: LoginResponse } | Failure;

type ActionResult = { ok: true } | Failure;

const connectionError = "Kunne ikke få forbindelse til serveren. Prøv igen.";

// POSTs JSON to si-backend. Resolves with null when the server can't be reached.
async function postJson(endpoint: string, body: unknown): Promise<Response | null> {
  try {
    return await apiFetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    // fetch rejects with a TypeError when the server can't be reached (no
    // network, wrong address, backend not running) and an AbortError on timeout.
    // Anything else, e.g. a missing EXPO_PUBLIC_API_URL, is a bug to show as is.
    if (
      error instanceof TypeError ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      return null;
    }

    throw error;
  }
}

// The backend's messages for 400, 401 and 403 are written for the user
// (e.g. "Koden er forkert eller udløbet"). Other errors get a general message.
async function toFailure(response: Response | null): Promise<Failure> {
  if (!response) {
    return { ok: false, error: connectionError };
  }

  if ([400, 401, 403].includes(response.status)) {
    const body: ErrorResponse = await response.json();

    return {
      ok: false,
      error: Array.isArray(body.message)
        ? body.message.join(", ")
        : body.message,
    };
  }

  if (response.status === 429) {
    return { ok: false, error: "For mange forsøg. Vent lidt, og prøv igen." };
  }

  return { ok: false, error: "Noget gik galt. Prøv igen senere." };
}

export async function login(input: LoginInput): Promise<LoginResult> {
  const response = await postJson("auth/login", input);

  if (!response?.ok) {
    return toFailure(response);
  }

  return { ok: true, data: await response.json() };
}

// The backend answers the same whether or not the email has an account,
// so a success here doesn't mean that a code was sent
export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const response = await postJson("auth/forgot-password", { email });

  return response?.ok ? { ok: true } : toFailure(response);
}

// 204 when the code was right and the new password is saved
export async function resetPassword(input: ResetPasswordInput): Promise<ActionResult> {
  const response = await postJson("auth/reset-password", input);

  return response?.ok ? { ok: true } : toFailure(response);
}
