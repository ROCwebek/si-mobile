import { fireEvent, render, screen, userEvent } from "@testing-library/react-native";

import { CreateAccountForm } from "@/components/auth/CreateAccountForm";
import type { CreateUserFailure } from "@/types/user";

const consentLabel =
  "Jeg accepterer privatlivspolitikken og at SeenIt gemmer mine data.";

// The form gets the sign-up call through onSubmit, so these tests need no backend
async function setup(onSubmitResult: CreateUserFailure | null = null) {
  const onSubmit = jest.fn().mockResolvedValue(onSubmitResult);
  const user = userEvent.setup();

  await render(<CreateAccountForm onSubmit={onSubmit} />);

  return { onSubmit, user };
}

async function fillIn(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  email: string,
  password: string,
) {
  await user.type(screen.getByLabelText("Navn, påkrævet"), name);
  await user.type(screen.getByLabelText("E-mail, påkrævet"), email);
  await user.type(screen.getByLabelText("Adgangskode, påkrævet"), password);
}

test("checks every field and the consent before sending", async () => {
  const { onSubmit, user } = await setup();

  await fillIn(user, "A", "navn@mail", "kort");
  await user.press(screen.getByRole("button", { name: "Opret konto" }));

  expect(screen.getByText("Navnet skal være mellem 2 og 20 tegn")).toBeOnTheScreen();
  expect(screen.getByText("Indtast en gyldig e-mailadresse")).toBeOnTheScreen();
  expect(screen.getByText("Adgangskoden skal være mindst 8 tegn")).toBeOnTheScreen();
  expect(
    screen.getByText("Du skal acceptere privatlivspolitikken for at oprette en konto"),
  ).toBeOnTheScreen();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("doesn't create an account without consent", async () => {
  const { onSubmit, user } = await setup();
  const consent = screen.getByRole("checkbox", { name: consentLabel });

  await fillIn(user, "Navn", "navn@mail.dk", "hemmelig");
  await user.press(consent);
  expect(consent).toBeChecked();
  await user.press(consent);
  expect(consent).not.toBeChecked();
  await user.press(screen.getByRole("button", { name: "Opret konto" }));

  expect(onSubmit).not.toHaveBeenCalled();
});

test("sends the trimmed name and email in the backend's format", async () => {
  const { onSubmit, user } = await setup();

  await fillIn(user, " Navn ", " navn@mail.dk ", "hemmelig");
  await user.press(screen.getByRole("checkbox", { name: consentLabel }));
  await user.press(screen.getByRole("button", { name: "Opret konto" }));

  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onSubmit).toHaveBeenCalledWith({
    user_name: "Navn",
    user_email: "navn@mail.dk",
    user_password: "hemmelig",
  });
});

test("shows a field's rule when the user leaves it, before submitting", async () => {
  const { user } = await setup();

  await user.type(screen.getByLabelText("Adgangskode, påkrævet"), "kort");

  expect(screen.getByText("Adgangskoden skal være mindst 8 tegn")).toBeOnTheScreen();
  expect(
    screen.queryByText("Navnet skal være mellem 2 og 20 tegn"),
  ).not.toBeOnTheScreen();
});

test("shows a taken email under the email field until it is changed", async () => {
  const error = "E-mailen er allerede i brug";
  const { user } = await setup({ ok: false, error, field: "user_email" });
  const email = screen.getByLabelText("E-mail, påkrævet");

  await fillIn(user, "Navn", "navn@mail.dk", "hemmelig");
  await user.press(screen.getByRole("checkbox", { name: consentLabel }));
  await user.press(screen.getByRole("button", { name: "Opret konto" }));

  expect(await screen.findByText(error)).toBeOnTheScreen();
  // The field's own error, which screen readers get as its hint
  expect(email).toHaveProp("accessibilityHint", error);

  // Leaving the field without changing it keeps the error
  await fireEvent(email, "blur");
  expect(screen.getByText(error)).toBeOnTheScreen();

  await user.type(email, "x");
  expect(screen.queryByText(error)).not.toBeOnTheScreen();
});

test("shows an error that isn't about one field above the form", async () => {
  const error = "Kunne ikke få forbindelse til serveren. Prøv igen.";
  const { user } = await setup({ ok: false, error });

  await fillIn(user, "Navn", "navn@mail.dk", "hemmelig");
  await user.press(screen.getByRole("checkbox", { name: consentLabel }));
  await user.press(screen.getByRole("button", { name: "Opret konto" }));

  expect(await screen.findByText(error)).toBeOnTheScreen();
});
