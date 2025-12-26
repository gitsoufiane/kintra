import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";

export default function CreateScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">Create Game</Text>
        <Text variant="muted" className="mt-2">
          Create a new game for others to join
        </Text>
      </View>
    </SafeAreaView>
  );
}
