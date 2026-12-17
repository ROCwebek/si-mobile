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
