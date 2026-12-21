import type {
  LoginFailure,
  LoginInput,
  LoginResponse,
  ResetPasswordInput,
} from "@/types/auth";
import type { CreateUserFailure, CreateUserInput } from "@/types/user";

import { apiFetch, ConnectionError } from "./client";

type ErrorResponse = {
  message: string | string[];
};

type Failure = { ok: false; error: string };

type LoginResult = { ok: true; data: LoginResponse } | LoginFailure;

type CreateUserResult = { ok: true } | CreateUserFailure;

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
    // Anything else, e.g. a missing EXPO_PUBLIC_API_URL, is a bug to show as is
    if (error instanceof ConnectionError) {
      return null;
    }

    throw error;
  }
}

// The backend's messages for 400, 401, 403 and 409 are written for the user
// (e.g. "Koden er forkert eller udløbet"). Other errors get a general message.
async function toFailure(response: Response | null): Promise<Failure> {
  if (!response) {
    return { ok: false, error: connectionError };
  }

  if ([400, 401, 403, 409].includes(response.status)) {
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
    const failure = await toFailure(response);

    // The backend only answers 403 here when the email isn't verified
    return response?.status === 403
      ? { ...failure, isUnverified: true }
      : failure;
  }

  return { ok: true, data: await response.json() };
}

// The backend's messages about one field, and what to show under that field.
// The last one is for the few emails that validateEmail lets through, e.g.
// "navn@mail.d1".
const createUserFieldErrors: Record<
  string,
  Pick<CreateUserFailure, "error" | "field">
> = {
  "Email er allerede i brug": {
    field: "user_email",
    error: "E-mailen er allerede i brug",
  },
  "Brugernavnet er allerede taget": {
    field: "user_name",
    error: "Navnet er allerede taget",
  },
  "user_email must be an email": {
    field: "user_email",
    error: "Indtast en gyldig e-mailadresse",
  },
};

// The backend emails a verification link. The user can't log in before using it.
export async function createUser(input: CreateUserInput): Promise<CreateUserResult> {
  const response = await postJson("users", input);

  if (response?.ok) {
    return { ok: true };
  }

  const failure = await toFailure(response);

  // Any other error keeps its message and has no field
  return { ...failure, ...createUserFieldErrors[failure.error] };
}

// Sends a new link, which replaces the old one. Like forgot-password, the
// answer doesn't tell whether an email was sent.
export async function resendVerification(email: string): Promise<ActionResult> {
  const response = await postJson("auth/resend-verification", { email });

  return response?.ok ? { ok: true } : toFailure(response);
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
