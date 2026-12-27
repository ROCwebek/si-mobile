import { useEffect, useState } from "react";

import { getMovieReviews } from "@/lib/api/reviews";
import type { Review } from "@/types/review";

export type ReviewsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; reviews: Review[] };

export function useMovieReviews(movieId: string) {
  const [state, setState] = useState<ReviewsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  useEffect(() => {
    let ignore = false;

    getMovieReviews(movieId)
      .then((reviews) => {
        if (!ignore) {
          setState({ status: "success", reviews });
        }
      })
      .catch(() => {
        if (!ignore) {
          setState({ status: "error" });
        }
      });

    return () => {
      ignore = true;
    };
  }, [movieId, attempt]);

  return { state, reload: retry };
}
