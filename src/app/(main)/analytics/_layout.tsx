import { Stack } from 'expo-router';

export default function AnalyticsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="chart" />
      <Stack.Screen name="prediction" />
      <Stack.Screen name="suggestions" />
      <Stack.Screen name="dashboard" />
    </Stack>
  );
}
