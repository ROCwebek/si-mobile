// expo-secure-store does not work on web, so the web build keeps the token in
// localStorage. Any script on the page can read localStorage, so this is only
// meant for trying the app in a browser; si-web is the real website.
const tokenKey = "access_token";

function hasLocalStorage(): boolean {
  // localStorage does not exist while the web build renders on the server
  return typeof localStorage !== "undefined";
}

export async function getAccessToken(): Promise<string | null> {
  return hasLocalStorage() ? localStorage.getItem(tokenKey) : null;
}

export async function setAccessToken(accessToken: string): Promise<void> {
  if (hasLocalStorage()) {
    localStorage.setItem(tokenKey, accessToken);
  }
}

export async function deleteAccessToken(): Promise<void> {
  if (hasLocalStorage()) {
    localStorage.removeItem(tokenKey);
  }
}
