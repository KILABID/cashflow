import { Stack } from 'expo-router';

export default function MainLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="budgets" />
      <Stack.Screen name="recurring" />
      <Stack.Screen name="analytics" />
    </Stack>
  );
}
