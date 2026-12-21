import { fireEvent, render, screen } from "@testing-library/react-native";

import { MovieActions } from "@/components/movies/MovieActions";
import { useWatchlist } from "@/hooks/use-watchlist";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "@/lib/api/watchlist";

jest.mock("@/lib/api/watchlist");

function Actions({ hasReview = true }: { hasReview?: boolean }) {
  const watchlist = useWatchlist("movie", "token");
  return <MovieActions hasReview={hasReview} watchlist={watchlist} onRate={watchlist.reload} />;
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getWatchlist).mockResolvedValue([]);
});

test("adds and removes a previously reviewed movie", async () => {
  await render(<Actions />);
  await fireEvent.press(await screen.findByLabelText("Tilføj til watchlist"));
  expect(addToWatchlist).toHaveBeenCalledWith("token", "movie");
  expect(screen.getByText("✓ På watchlist")).toBeOnTheScreen();
  await fireEvent.press(screen.getByLabelText("Fjern fra watchlist"));
  expect(removeFromWatchlist).toHaveBeenCalledWith("token", "movie");
  expect(screen.getByText("+ Watchlist")).toBeOnTheScreen();
});

test("allows retry after a load failure and preserves status if removal fails", async () => {
  jest.mocked(getWatchlist)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce([{
      movie_fk: "movie",
      user_fk: "user",
      added_at: "2026-12-21",
      movie: {
        movie_pk: "movie", title: "Gladiator", release_year: 2000,
        genres: [], description: null, runtime_minutes: null, poster_url: null,
      },
    }]);
  jest.mocked(removeFromWatchlist).mockRejectedValueOnce(new Error("offline"));
  await render(<Actions />);
  await fireEvent.press(await screen.findByText("Prøv igen"));
  await fireEvent.press(await screen.findByLabelText("Fjern fra watchlist"));
  expect(screen.getByText("✓ På watchlist")).toBeOnTheScreen();
  expect(screen.getByText(/kunne ikke opdateres/)).toBeOnTheScreen();
});

test("reflects server-side removal when membership is reloaded", async () => {
  await render(<Actions hasReview={false} />);
  await fireEvent.press(await screen.findByLabelText("Tilføj til watchlist"));
  await fireEvent.press(screen.getByLabelText("Bedøm film"));
  expect(getWatchlist).toHaveBeenCalledTimes(2);
  expect(await screen.findByText("+ Watchlist")).toBeOnTheScreen();
});
