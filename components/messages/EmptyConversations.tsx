import { View } from "react-native";
import { MessageSquare } from "lucide-react-native";
import { Text } from "@/components/ui/text";

export function EmptyConversations() {
  return (
    <View className="flex-1 items-center justify-center px-6 py-12">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-muted">
        <MessageSquare size={32} className="text-muted-foreground" />
      </View>
      <Text variant="h3" className="text-center">
        No conversations yet
      </Text>
      <Text variant="muted" className="mt-2 text-center">
        Connect with people to start chatting!
      </Text>
    </View>
  );
}
