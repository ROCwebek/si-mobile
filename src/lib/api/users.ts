import type {
  CreateUserInput,
  UpdateProfileInput,
  User,
} from "@/types/user";

import { ApiError, apiFetch } from "./client";

export async function getMyProfile(accessToken: string): Promise<User> {
  const response = await apiFetch("users/my-profile", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `User profile request failed (HTTP ${response.status}).`,
    );
  }

  return response.json();
}

// Public sign-up. The response is a text message, not a token, so it isn't
// read: send the user to log in afterwards. Rejects with ApiError status 400
// for invalid input and 409 when the email or user name is taken.
export async function createUser(input: CreateUserInput): Promise<void> {
  const response = await apiFetch("users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Create user request failed (HTTP ${response.status}).`,
    );
  }
}

// 204 without a body. Rejects with ApiError status 400 for invalid input and
// 409 when the email or user name is taken.
export async function updateMyProfile(
  accessToken: string,
  input: UpdateProfileInput,
): Promise<void> {
  const response = await apiFetch("users/my-profile", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Update profile request failed (HTTP ${response.status}).`,
    );
  }
}

// Deletes the user's own account. 204 without a body. Rejects with ApiError
// status 403 when the password is wrong.
export async function deleteMyProfile(
  accessToken: string,
  password: string,
): Promise<void> {
  const response = await apiFetch("users/my-profile", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Delete profile request failed (HTTP ${response.status}).`,
    );
  }
}
