import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "@/hooks/use-color-scheme";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { SessionProvider, useSession } from "@/hooks/use-session";
import { ToastProvider } from "@/hooks/use-toast";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <SessionProvider>
        <ToastProvider>
          <RootNavigator />
        </ToastProvider>
      </SessionProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { session, isLoading } = useSession();
  const isSignedIn = session !== null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Open to visitors too. The screens themselves ask for a login where
            it's needed: rating, saving and the watchlist. */}
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="movies/[movieId]"
          options={{
            headerShown: true,
            title: "Film",
            headerBackTitle: "Tilbage",
          }}
        />

        {/* Not guarded: Expo Router sends the user to the start screen when an
            open screen becomes guarded. Login goes back by itself instead. */}
        <Stack.Screen name="login" />

        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="create-account" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="reset-password" />
        </Stack.Protected>
      </Stack>

      {/* The overlay hides the native splash screen, so wait until the saved
          token has been checked. Otherwise the visitor version flashes by. */}
      {!isLoading && <AnimatedSplashOverlay />}
    </>
  );
}
