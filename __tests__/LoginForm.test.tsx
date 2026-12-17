import { render, screen, userEvent } from "@testing-library/react-native";

import { LoginForm } from "@/components/auth/LoginForm";

// LoginForm gets the login call through onSubmit, so these tests need no
// backend: a mock stands in for useSession().signIn
function setup(onSubmitResult: string | null = null) {
  const onSubmit = jest.fn().mockResolvedValue(onSubmitResult);
  const user = userEvent.setup();

  return { onSubmit, user };
}

async function fillIn(
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  password: string,
) {
  await user.type(screen.getByLabelText("E-mail, påkrævet"), email);
  await user.type(screen.getByLabelText("Adgangskode, påkrævet"), password);
}

test("shows validation errors and sends nothing when the fields are empty", async () => {
  const { onSubmit, user } = setup();
  await render(<LoginForm onSubmit={onSubmit} />);

  await user.press(screen.getByRole("button", { name: "Log ind" }));

  expect(screen.getByText("Indtast en gyldig e-mailadresse")).toBeOnTheScreen();
  expect(screen.getByText("Indtast din adgangskode")).toBeOnTheScreen();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("rejects an invalid email before calling the backend", async () => {
  const { onSubmit, user } = setup();
  await render(<LoginForm onSubmit={onSubmit} />);

  await fillIn(user, "navn@mail", "hemmelig");
  await user.press(screen.getByRole("button", { name: "Log ind" }));

  expect(screen.getByText("Indtast en gyldig e-mailadresse")).toBeOnTheScreen();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("removes a field error as soon as the value becomes valid", async () => {
  const { onSubmit, user } = setup();
  await render(<LoginForm onSubmit={onSubmit} />);

  await user.press(screen.getByRole("button", { name: "Log ind" }));
  await user.type(screen.getByLabelText("E-mail, påkrævet"), "navn@mail.dk");

  expect(screen.queryByText("Indtast en gyldig e-mailadresse")).not.toBeOnTheScreen();
  expect(screen.getByText("Indtast din adgangskode")).toBeOnTheScreen();
});

test("sends the trimmed email and the password when the form is valid", async () => {
  const { onSubmit, user } = setup();
  await render(<LoginForm onSubmit={onSubmit} />);

  await fillIn(user, " navn@mail.dk ", "hemmelig");
  await user.press(screen.getByRole("button", { name: "Log ind" }));

  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onSubmit).toHaveBeenCalledWith({
    email: "navn@mail.dk",
    password: "hemmelig",
  });
});

test("shows the server's error when the login is rejected", async () => {
  const { onSubmit, user } = setup("Ugyldige loginoplysninger");
  await render(<LoginForm onSubmit={onSubmit} />);

  await fillIn(user, "navn@mail.dk", "forkert");
  await user.press(screen.getByRole("button", { name: "Log ind" }));

  expect(await screen.findByText("Ugyldige loginoplysninger")).toBeOnTheScreen();
});
