import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { SegmentedControl } from "@/components/ui/segmented-control";

const DISCOVER_SEGMENTS = [
  { label: "Hangouts", value: "hangouts" },
  { label: "People", value: "people", disabled: true },
];

export default function DiscoverScreen() {
  const [activeSegment, setActiveSegment] = useState("hangouts");

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">Discover</Text>

        <SegmentedControl
          segments={DISCOVER_SEGMENTS}
          value={activeSegment}
          onChange={setActiveSegment}
          className="mt-4"
        />

        <View className="mt-6 flex-1">
          {activeSegment === "hangouts" ? (
            <View>
              <Text variant="muted">Find hangouts near you</Text>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text variant="h3" className="text-muted-foreground">
                Coming Soon
              </Text>
              <Text variant="muted" className="mt-2 text-center">
                Discover people to share activities with
              </Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
