import { render, screen, userEvent } from "@testing-library/react-native";

import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

// The form gets the reset call through onSubmit, so these tests need no backend
async function setup(onSubmitResult: string | null = null) {
  const onSubmit = jest.fn().mockResolvedValue(onSubmitResult);
  const user = userEvent.setup();

  await render(<ResetPasswordForm onSubmit={onSubmit} />);

  return { onSubmit, user };
}

async function fillIn(
  user: ReturnType<typeof userEvent.setup>,
  code: string,
  password: string,
  confirmPassword: string,
) {
  await user.type(screen.getByLabelText("Kode fra e-mailen, påkrævet"), code);
  await user.type(screen.getByLabelText("Ny adgangskode, påkrævet"), password);
  await user.type(
    screen.getByLabelText("Gentag adgangskode, påkrævet"),
    confirmPassword,
  );
}

test("checks the code, length and that the passwords match before sending", async () => {
  const { onSubmit, user } = await setup();

  await fillIn(user, "123", "kort", "andet");
  await user.press(screen.getByRole("button", { name: "Gem ny adgangskode" }));

  expect(screen.getByText("Koden skal være 6 cifre")).toBeOnTheScreen();
  expect(screen.getByText("Adgangskoden skal være mindst 8 tegn")).toBeOnTheScreen();
  expect(screen.getByText("Adgangskoderne er ikke ens")).toBeOnTheScreen();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("keeps only digits in the code field", async () => {
  const { onSubmit, user } = await setup();

  await fillIn(user, "12 34-56", "nykode1234", "nykode1234");
  await user.press(screen.getByRole("button", { name: "Gem ny adgangskode" }));

  expect(onSubmit).toHaveBeenCalledWith({ code: "123456", password: "nykode1234" });
});

test("shows the server's error, e.g. a wrong code", async () => {
  const { user } = await setup("Koden er forkert eller udløbet");

  await fillIn(user, "123456", "nykode1234", "nykode1234");
  await user.press(screen.getByRole("button", { name: "Gem ny adgangskode" }));

  expect(await screen.findByText("Koden er forkert eller udløbet")).toBeOnTheScreen();
});
