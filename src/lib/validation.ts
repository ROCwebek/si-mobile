const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Same rule and message as si-web's login form. Returns "" when the email is valid.
export function validateEmail(value: string): string {
  return emailPattern.test(value.trim()) ? "" : "Indtast en gyldig e-mailadresse";
}
