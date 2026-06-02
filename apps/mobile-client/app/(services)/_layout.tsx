import { Stack } from 'expo-router';

export default function ServicesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="vtc/search" />
      <Stack.Screen name="vtc/select-vehicle" />
      <Stack.Screen name="vtc/confirm" />
      <Stack.Screen name="vtc/tracking" />
      <Stack.Screen name="delivery/setup" />
      <Stack.Screen name="delivery/confirm" />
      <Stack.Screen name="delivery/tracking" />
      <Stack.Screen name="rental/browse" />
      <Stack.Screen name="rental/details" />
      <Stack.Screen name="rental/book" />
      <Stack.Screen name="fret/request" />
      <Stack.Screen name="fret/confirm" />
      <Stack.Screen name="fret/tracking" />
    </Stack>
  );
}
