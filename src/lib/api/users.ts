import type { User } from "@/types/user";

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
