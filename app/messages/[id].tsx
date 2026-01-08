import { useEffect, useMemo } from "react";
import {
  View,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useNavigation } from "expo-router";

import { Text } from "@/components/ui/text";
import { MessageThread, MessageInput } from "@/components/messages";
import {
  useConversation,
  useMessages,
  useSendMessage,
  useMarkAsRead,
} from "@/hooks/queries";
import { useAuthStore } from "@/stores/authStore";
import { ACTIVITIES } from "@/lib/constants";
import { ActivityType } from "@/types";

function getActivityEmoji(type: ActivityType): string {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
}

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { user } = useAuthStore();

  // Data fetching
  const {
    data: conversation,
    isLoading: isLoadingConversation,
    error: conversationError,
  } = useConversation(id);

  const {
    data: messagesData,
    isLoading: isLoadingMessages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(id);

  // Mutations
  const { mutate: sendMessage, isPending: isSending } = useSendMessage(id);
  const { mutate: markAsRead } = useMarkAsRead();

  // Flatten paginated messages
  const messages = useMemo(() => {
    if (!messagesData?.pages) return [];
    return messagesData.pages.flat();
  }, [messagesData?.pages]);

  // Set header title based on conversation type
  useEffect(() => {
    if (!conversation) return;

    let title = "Conversation";

    if (conversation.type === "direct" && conversation.other_user) {
      title = conversation.other_user.display_name;
    } else if (conversation.type === "game" && conversation.game) {
      const emoji = getActivityEmoji(conversation.game.activity_type);
      title = `${emoji} ${conversation.game.title}`;
    }

    navigation.setOptions({ title });
  }, [conversation, navigation]);

  // Mark as read when opening conversation
  useEffect(() => {
    if (id) {
      markAsRead(id);
    }
  }, [id, markAsRead]);

  const handleSend = (content: string) => {
    sendMessage(content);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  // Loading state
  if (isLoadingConversation || isLoadingMessages) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  // Error/Not found state
  if (!conversation || conversationError) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <Text variant="muted">Conversation not found</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <Text variant="muted">Please sign in to view messages</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View className="flex-1">
          <MessageThread
            messages={messages}
            currentUserId={user.id}
            conversationType={conversation.type}
            onLoadMore={handleLoadMore}
            isLoadingMore={isFetchingNextPage}
            hasMore={hasNextPage}
          />
        </View>
        <MessageInput onSend={handleSend} disabled={isSending} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
