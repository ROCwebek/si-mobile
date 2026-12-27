import type { User } from "@/types/user";

import { apiRequest } from "./client";

export async function getMyProfile(accessToken: string): Promise<User> {
  const response = await apiRequest("users/my-profile", { accessToken });

  return response.json();
}

// Deletes the user's own account. 204 without a body. Rejects with ApiError
// status 403 when the password is wrong.
export async function deleteMyProfile(
  accessToken: string,
  password: string,
): Promise<void> {
  await apiRequest("users/my-profile", {
    method: "DELETE",
    accessToken,
    body: { password },
  });
}
