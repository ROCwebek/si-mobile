// name@domain.tld: dots only between other characters, so "navn@mail..dk" is
// wrong, and at least 2 characters after the last dot, so "navn@mail.d" is too
const emailPattern = /^[^\s@,.]+(\.[^\s@,.]+)*@([^\s@,.]+\.)+[^\s@,.]{2,}$/;

// Stops the common typos before a request. The backend's IsEmail is the final
// rule and a little stricter. Returns "" when the email is valid.
export function validateEmail(value: string): string {
  return emailPattern.test(value.trim()) ? "" : "Indtast en gyldig e-mailadresse";
}

// For choosing a password (sign up, reset). Same rule as the backend's DTOs.
// Returns "" when the password is valid.
export function validateNewPassword(value: string): string {
  return value.length >= 8 ? "" : "Adgangskoden skal være mindst 8 tegn";
}
