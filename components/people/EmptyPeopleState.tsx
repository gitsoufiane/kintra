import { View } from "react-native";
import { Users } from "lucide-react-native";
import { Text } from "@/components/ui/text";

export function EmptyPeopleState() {
  return (
    <View className="flex-1 items-center justify-center px-6 py-12">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Users size={32} className="text-muted-foreground" />
      </View>
      <Text variant="h3" className="text-center">
        No people found nearby
      </Text>
      <Text variant="muted" className="mt-2 text-center">
        Try adjusting your filters or expanding your search distance
      </Text>
    </View>
  );
}
