import AppTabs from "@/components/app-tabs";

// Only reachable when signed in, see Stack.Protected in src/app/_layout.tsx
export default function TabLayout() {
  return <AppTabs />;
}
