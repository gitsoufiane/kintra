import { Stack } from "expo-router";

export default function MessagesLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="[id]"
        options={{
          title: "Conversation",
          headerBackTitle: "Messages",
        }}
      />
    </Stack>
  );
}
