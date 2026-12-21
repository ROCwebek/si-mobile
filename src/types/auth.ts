export type LoginInput = {
  email: string;
  password: string;
};

// The user the backend sends back with the token
export type SessionUser = {
  user_pk: string;
  user_name: string;
  user_email: string;
};

export type LoginResponse = {
  access_token: string;
  user: SessionUser;
};

export type LoginFailure = {
  ok: false;
  // A message to show the user
  error: string;
  // The password was right, but the link in the verification email isn't used yet
  isUnverified?: boolean;
};

export type ResetPasswordInput = {
  email: string;
  // The 6-digit code from the email
  code: string;
  password: string;
};
