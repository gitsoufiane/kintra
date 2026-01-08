import { View, RefreshControl, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Text } from "@/components/ui/text";
import { ConversationList, EmptyConversations } from "@/components/messages";
import { useConversations } from "@/hooks/queries";
import { ConversationWithDetails } from "@/types";

export default function MessagesScreen() {
  const router = useRouter();
  const {
    data: conversations,
    isLoading,
    isRefetching,
    refetch,
  } = useConversations();

  const handleConversationPress = (conversation: ConversationWithDetails) => {
    router.push(`/messages/${conversation.id}`);
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const hasConversations = conversations && conversations.length > 0;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 p-4">
        <Text variant="h2">Messages</Text>

        <View className="mt-6 flex-1">
          {hasConversations ? (
            <ConversationList
              conversations={conversations}
              onPress={handleConversationPress}
              refreshControl={
                <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
              }
            />
          ) : (
            <EmptyConversations />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
