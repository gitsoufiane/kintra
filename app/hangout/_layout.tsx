import { Stack } from "expo-router";

export default function HangoutLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: "Back",
      }}
    >
      <Stack.Screen
        name="create"
        options={{
          title: "Create Hangout",
        }}
      />
    </Stack>
  );
}
