export type User = {
  user_pk: string;
  user_name: string;
  user_email: string;
  role: string;
  created_at: string;
  verified_at: string | null;
};

// Same fields as the backend's CreateUserDto
export type CreateUserInput = {
  user_name: string;
  user_email: string;
  user_password: string;
};

export type CreateUserFailure = {
  ok: false;
  // A message to show the user
  error: string;
  // Set when the error is about one field, e.g. the email is taken
  field?: keyof CreateUserInput;
};
