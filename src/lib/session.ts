import * as SecureStore from "expo-secure-store";

// A phone has no browser cookie jar for the token like si-web's httpOnly cookie,
// so it lives in the iOS Keychain / Android Keystore and is sent as a Bearer header.
// The web build uses session.web.ts instead.
const tokenKey = "access_token";

export function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(tokenKey);
}

export function setAccessToken(accessToken: string): Promise<void> {
  return SecureStore.setItemAsync(tokenKey, accessToken);
}

export function deleteAccessToken(): Promise<void> {
  return SecureStore.deleteItemAsync(tokenKey);
}
