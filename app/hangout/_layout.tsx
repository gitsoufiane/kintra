import { Stack, useRouter } from "expo-router";
import { Pressable } from "react-native";
import { ChevronLeft } from "lucide-react-native";

export default function HangoutLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="create"
        options={{
          title: "Create Hangout",
          headerLeft: () => (
            <Pressable onPress={() => router.back()} className="p-2">
              <ChevronLeft size={24} className="text-foreground" />
            </Pressable>
          ),
        }}
      />
      <Stack.Screen
        name="pick-location"
        options={{
          title: "Select Location",
          presentation: "modal",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
