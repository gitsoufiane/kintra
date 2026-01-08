import { useCallback } from "react";
import { View, FlatList, ActivityIndicator } from "react-native";
import { Text } from "@/components/ui/text";
import { MessageBubble } from "./MessageBubble";
import { MessageWithSender, ConversationType } from "@/types";
import { formatFullDate, parseDate } from "@/lib/date";
import { isToday, isYesterday, isSameDay } from "date-fns";

interface MessageThreadProps {
  messages: MessageWithSender[];
  currentUserId: string;
  conversationType?: ConversationType;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  hasMore?: boolean;
}

/**
 * Format date for separator - shows "Today", "Yesterday", or full date
 */
function formatDateSeparator(dateString: string): string {
  const date = parseDate(dateString);

  if (isToday(date)) {
    return "Today";
  }
  if (isYesterday(date)) {
    return "Yesterday";
  }
  return formatFullDate(dateString);
}

/**
 * Check if we should show a date separator before this message
 */
function shouldShowDateSeparator(
  currentMessage: MessageWithSender,
  previousMessage: MessageWithSender | undefined,
): boolean {
  if (!previousMessage) {
    return true; // Always show for first message
  }

  const currentDate = parseDate(currentMessage.created_at);
  const previousDate = parseDate(previousMessage.created_at);

  return !isSameDay(currentDate, previousDate);
}

function DateSeparator({ date }: { date: string }) {
  return (
    <View className="my-4 items-center">
      <View className="rounded-full bg-muted px-3 py-1">
        <Text className="text-xs text-muted-foreground">
          {formatDateSeparator(date)}
        </Text>
      </View>
    </View>
  );
}

export function MessageThread({
  messages,
  currentUserId,
  conversationType = "direct",
  onLoadMore,
  isLoadingMore = false,
  hasMore = false,
}: MessageThreadProps) {
  const showAvatars = conversationType === "game";

  const renderItem = useCallback(
    ({ item, index }: { item: MessageWithSender; index: number }) => {
      const isOwnMessage = item.sender_id === currentUserId;
      // Since FlatList is inverted, previous message is at index + 1
      const previousMessage = messages[index + 1];
      const showSeparator = shouldShowDateSeparator(item, previousMessage);

      return (
        <View>
          {showSeparator && <DateSeparator date={item.created_at} />}
          <MessageBubble
            message={item}
            isOwnMessage={isOwnMessage}
            showAvatar={showAvatars && !isOwnMessage}
          />
        </View>
      );
    },
    [currentUserId, messages, showAvatars],
  );

  const handleEndReached = useCallback(() => {
    if (hasMore && !isLoadingMore && onLoadMore) {
      onLoadMore();
    }
  }, [hasMore, isLoadingMore, onLoadMore]);

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;

    return (
      <View className="py-4">
        <ActivityIndicator size="small" />
      </View>
    );
  }, [isLoadingMore]);

  const renderEmpty = useCallback(() => {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text variant="muted" className="text-center">
          No messages yet. Send a message to start the conversation!
        </Text>
      </View>
    );
  }, []);

  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      inverted
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: 8,
      }}
      showsVerticalScrollIndicator={false}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
    />
  );
}
