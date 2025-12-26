import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";

export default function DiscoverScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">Discover Games</Text>
        <Text variant="muted" className="mt-2">
          Find games near you
        </Text>
      </View>
    </SafeAreaView>
  );
}
