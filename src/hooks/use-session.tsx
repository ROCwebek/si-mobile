import { createContext, use, useEffect, useState } from "react";
import type { PropsWithChildren } from "react";

import { login } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { getMyProfile } from "@/lib/api/users";
import {
  deleteAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/session";
import type { LoginFailure, LoginInput, SessionUser } from "@/types/auth";

type Session = {
  accessToken: string;
  user: SessionUser;
};

type SessionContextValue = {
  session: Session | null;
  // True until the saved token has been checked when the app starts
  isLoading: boolean;
  // Resolves with why the login failed, or null when the user is signed in
  signIn: (input: LoginInput) => Promise<LoginFailure | null>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession(): SessionContextValue {
  const value = use(SessionContext);

  if (!value) {
    throw new Error("useSession must be used inside <SessionProvider>");
  }

  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // The token only lives for 15 minutes, so a saved token is often expired by
  // the next app start. Ask the backend before trusting it.
  useEffect(() => {
    let ignore = false;

    async function restoreSession() {
      try {
        const accessToken = await getAccessToken();

        if (!accessToken) {
          return;
        }

        const user = await getMyProfile(accessToken);

        if (!ignore) {
          setSession({ accessToken, user });
        }
      } catch (error) {
        // 401: expired or invalid token. Any other error (offline, backend
        // down) keeps the token, so the next app start can try again.
        if (error instanceof ApiError && error.status === 401) {
          await deleteAccessToken();
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      ignore = true;
    };
  }, []);

  async function signIn(input: LoginInput): Promise<LoginFailure | null> {
    const result = await login(input);

    if (!result.ok) {
      return result;
    }

    await setAccessToken(result.data.access_token);
    setSession({
      accessToken: result.data.access_token,
      user: result.data.user,
    });

    return null;
  }

  async function signOut(): Promise<void> {
    await deleteAccessToken();
    setSession(null);
  }

  return (
    <SessionContext value={{ session, isLoading, signIn, signOut }}>
      {children}
    </SessionContext>
  );
}
