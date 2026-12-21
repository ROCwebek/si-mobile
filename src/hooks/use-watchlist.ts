import { useEffect, useState } from "react";

import { ApiError } from "@/lib/api/client";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "@/lib/api/watchlist";

type WatchlistState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; included: boolean; message?: string }
  | { status: "saving"; included: boolean };

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError && error.status === 401
    ? "Dit login er udløbet. Log ind igen."
    : fallback;
}

export function useWatchlist(movieId: string, accessToken?: string) {
  const [state, setState] = useState<WatchlistState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  function reload() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  useEffect(() => {
    if (!accessToken) return;
    let ignore = false;

    getWatchlist(accessToken)
      .then((entries) => {
        if (ignore) return;
        const included = entries.some((entry) => entry.movie_fk === movieId);
        setState({ status: "ready", included });
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setState({
          status: "error",
          message: errorMessage(error, "Din watchlist kunne ikke hentes."),
        });
      });

    return () => {
      ignore = true;
    };
  }, [accessToken, movieId, attempt]);

  async function toggle() {
    if (!accessToken || state.status !== "ready") return;
    const { included } = state;
    setState({ status: "saving", included });
    try {
      const update = included ? removeFromWatchlist : addToWatchlist;
      await update(accessToken, movieId);
    } catch (error) {
      // Another device may already have removed this movie.
      if (included && error instanceof ApiError && error.status === 404) {
        setState({ status: "ready", included: false });
        return;
      }
      setState({
        status: "ready",
        included,
        message: errorMessage(error, "Din watchlist kunne ikke opdateres. Prøv igen."),
      });
      return;
    }
    setState({ status: "ready", included: !included });
  }

  return { state, reload, toggle };
}
