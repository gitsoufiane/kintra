import { FlatList, View, RefreshControlProps } from "react-native";
import { ConversationItem } from "./ConversationItem";
import { ConversationWithDetails } from "@/types";

interface ConversationListProps {
  conversations: ConversationWithDetails[];
  onPress: (conversation: ConversationWithDetails) => void;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}

export function ConversationList({
  conversations,
  onPress,
  refreshControl,
}: ConversationListProps) {
  // Sort conversations by most recent message or updated_at
  const sortedConversations = [...conversations].sort((a, b) => {
    const aTime = a.last_message?.created_at ?? a.updated_at;
    const bTime = b.last_message?.created_at ?? b.updated_at;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });

  return (
    <FlatList
      data={sortedConversations}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ConversationItem conversation={item} onPress={() => onPress(item)} />
      )}
      ItemSeparatorComponent={() => (
        <View className="ml-[76px] h-px bg-border" />
      )}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={refreshControl}
    />
  );
}
