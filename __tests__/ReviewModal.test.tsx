import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Alert } from "react-native";

import { ReviewModal } from "@/components/reviews/ReviewModal";
import { createReview, deleteMyReview, updateMyReview } from "@/lib/api/reviews";

jest.mock("@/lib/api/reviews");

const props = {
  movie: { movie_pk: "movie", title: "Gladiator" },
  accessToken: "token",
  onClose: jest.fn(),
  onRefresh: jest.fn(),
};

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

const existing = {
  user_pk: "user", user_name: "Jon", created_at: "2026-01-01", rating: 3, review: "God",
};

// The first React Native render can take over 5 seconds on a cold CI runner.
test("requires stars and allows saving without text", async () => {
  await render(<ReviewModal {...props} />);
  expect(screen.queryByText("Slet bedømmelse")).toBeNull();
  const save = screen.getByRole("button", { name: "Gem bedømmelse" });
  expect(save).toBeDisabled();
  await fireEvent.press(screen.getByLabelText("4 stjerner"));
  await fireEvent.press(save);
  expect(createReview).toHaveBeenCalledWith("token", "movie", { rating: 4, review: "" });
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
}, 15_000);

test("prefills an existing review and keeps the draft after a failed update", async () => {
  jest.mocked(updateMyReview).mockRejectedValueOnce(new Error("offline"));
  await render(<ReviewModal {...props} existing={existing} />);
  expect(screen.getByLabelText("3 stjerner")).toBeChecked();
  await fireEvent.changeText(screen.getByDisplayValue("God"), "Fantastisk");
  await fireEvent.press(screen.getByLabelText("5 stjerner"));
  const save = screen.getByRole("button", { name: "Gem ændringer" });
  await fireEvent.press(save);
  expect(screen.getByDisplayValue("Fantastisk")).toBeOnTheScreen();
  expect(props.onRefresh).not.toHaveBeenCalled();
  await fireEvent.press(save);
  expect(updateMyReview).toHaveBeenLastCalledWith("token", "movie", {
    rating: 5, review: "Fantastisk",
  });
  expect(createReview).not.toHaveBeenCalled();
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
});

test("deletes only after confirmation and refreshes the movie", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await render(<ReviewModal {...props} existing={existing} />);
  await fireEvent.press(screen.getByText("Slet bedømmelse"));
  const buttons = alert.mock.calls[0][2];
  expect(buttons).toContainEqual({ text: "Annuller", style: "cancel" });
  expect(deleteMyReview).not.toHaveBeenCalled();
  await act(async () => {
    await buttons?.find((button) => button.style === "destructive")?.onPress?.();
  });
  expect(deleteMyReview).toHaveBeenCalledWith("token", "movie");
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
});

test("keeps the review open if deletion fails", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  jest.mocked(deleteMyReview).mockRejectedValueOnce(new Error("offline"));
  await render(<ReviewModal {...props} existing={existing} />);
  await fireEvent.press(screen.getByText("Slet bedømmelse"));
  await act(async () => {
    await alert.mock.calls[0][2]?.[1].onPress?.();
  });
  expect(screen.getByText("Bedømmelsen kunne ikke slettes. Prøv igen.")).toBeOnTheScreen();
  expect(screen.getByDisplayValue("God")).toBeOnTheScreen();
  expect(props.onRefresh).not.toHaveBeenCalled();
});
