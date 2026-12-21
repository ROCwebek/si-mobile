export type User = {
  user_pk: string;
  user_name: string;
  user_email: string;
  role: string;
  created_at: string;
  verified_at: string | null;
};

export type CreateUserInput = {
  // 2 to 20 characters
  user_name: string;
  user_email: string;
  // At least 8 characters
  user_password: string;
};

// Send one or both fields. The password can't be changed here.
export type UpdateProfileInput = {
  user_name?: string;
  user_email?: string;
};

export type CreateUserFailure = {
  ok: false;
  // A message to show the user
  error: string;
  // Set when the error is about one field, e.g. the email is taken
  field?: keyof CreateUserInput;
};
