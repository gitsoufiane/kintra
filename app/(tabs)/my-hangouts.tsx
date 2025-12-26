import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Text } from "@/components/ui/text";
import { FAB } from "@/components/ui/fab";

export default function MyHangoutsScreen() {
  const router = useRouter();

  const handleCreateHangout = () => {
    router.push("/hangout/create");
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">My Hangouts</Text>
        <Text variant="muted" className="mt-2">
          Hangouts you've created and joined
        </Text>
      </View>
      <FAB onPress={handleCreateHangout} />
    </SafeAreaView>
  );
}
