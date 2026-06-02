import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AuthProvider } from "@/contexts/AuthContext";
import { DriverProvider } from "@/contexts/DriverContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <DriverProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0A0A0A" } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
        <StatusBar style="light" />
      </DriverProvider>
    </AuthProvider>
  );
}
