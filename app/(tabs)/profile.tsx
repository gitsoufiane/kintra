import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";

export default function ProfileScreen() {
  const { user, signOut } = useAuthStore();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">Profile</Text>
        <Text variant="muted" className="mt-2">
          {user?.email}
        </Text>

        <View className="mt-8">
          <Button variant="destructive" onPress={signOut}>
            <Text className="text-white">Sign Out</Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
