import { fireEvent, render, screen } from "@testing-library/react-native";

import { ReviewModal } from "@/components/reviews/ReviewModal";
import { createReview, updateMyReview } from "@/lib/api/reviews";

jest.mock("@/lib/api/reviews");

const props = {
  movie: { movie_pk: "movie", title: "Gladiator" },
  accessToken: "token",
  onClose: jest.fn(),
  onRefresh: jest.fn(),
};

beforeEach(() => jest.clearAllMocks());

test("requires stars and allows saving without text", async () => {
  await render(<ReviewModal {...props} />);
  const save = screen.getByRole("button", { name: "Gem bedømmelse" });
  expect(save).toBeDisabled();
  await fireEvent.press(screen.getByLabelText("4 stjerner"));
  await fireEvent.press(save);
  expect(createReview).toHaveBeenCalledWith("token", "movie", { rating: 4, review: "" });
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
});

test("prefills an existing review and keeps the draft after a failed update", async () => {
  const existing = {
    user_pk: "user", user_name: "Jon", created_at: "2026-01-01", rating: 3, review: "God",
  };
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
