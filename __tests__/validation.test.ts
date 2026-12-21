import { validateEmail } from "@/lib/validation";

test.each([
  "navn@mail.dk",
  " navn@mail.dk ",
  "for.efternavn+film@mail.co.uk",
  "søren@blåbær.dk",
])("accepts %s", (email) => {
  expect(validateEmail(email)).toBe("");
});

test.each([
  "",
  "navn",
  "navn@mail",
  "navn@mail.d",
  "navn@mail..dk",
  "navn@mail.dk.",
  "navn@.dk",
  "na..vn@mail.dk",
  "navn@mail,dk",
  "navn@@mail.dk",
])("rejects %s before a request is sent", (email) => {
  expect(validateEmail(email)).toBe("Indtast en gyldig e-mailadresse");
});
