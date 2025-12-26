import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";

export default function CreateHangoutScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={["bottom"]}>
      <ScrollView className="flex-1 p-4">
        <Text variant="muted">
          Create a new hangout for others to join
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
