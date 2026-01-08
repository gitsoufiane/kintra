import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/date";
import { ConversationWithDetails } from "@/types";
import { ACTIVITIES } from "@/lib/constants";

interface ConversationItemProps {
  conversation: ConversationWithDetails;
  onPress: () => void;
}

const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export function ConversationItem({
  conversation,
  onPress,
}: ConversationItemProps) {
  const isGameConversation = conversation.type === "game";
  const hasUnread = (conversation.unread_count ?? 0) > 0;

  // Get display name and avatar
  const displayName = isGameConversation
    ? (conversation.game?.title ?? "Game Chat")
    : (conversation.other_user?.display_name ?? "Unknown");

  const avatarUrl = isGameConversation
    ? null // Game chats don't have avatars
    : conversation.other_user?.avatar_url;

  // Get activity emoji for game conversations
  const activityEmoji = isGameConversation
    ? (ACTIVITIES.find((a) => a.type === conversation.game?.activity_type)
        ?.emoji ?? "🎮")
    : null;

  // Format last message preview
  const lastMessagePreview =
    conversation.last_message?.content ?? "No messages yet";
  const lastMessageTime = conversation.last_message?.created_at
    ? formatRelativeTime(conversation.last_message.created_at)
    : "";

  return (
    <Pressable onPress={onPress} className="active:bg-muted/50">
      <View className="flex-row items-center gap-3 px-4 py-3">
        {/* Avatar */}
        <View className="relative">
          <Avatar className="size-12">
            {avatarUrl ? <AvatarImage source={{ uri: avatarUrl }} /> : null}
            <AvatarFallback>
              <Text className="text-base font-medium">
                {activityEmoji ?? getInitials(displayName)}
              </Text>
            </AvatarFallback>
          </Avatar>
          {/* Unread indicator dot */}
          {hasUnread && (
            <View className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-primary" />
          )}
        </View>

        {/* Content */}
        <View className="flex-1 gap-0.5">
          {/* Name and time row */}
          <View className="flex-row items-center justify-between">
            <Text
              className={cn("flex-1 text-base", hasUnread && "font-semibold")}
              numberOfLines={1}
            >
              {displayName}
            </Text>
            {lastMessageTime && (
              <Text
                className={cn(
                  "ml-2 text-xs",
                  hasUnread ? "text-primary" : "text-muted-foreground",
                )}
              >
                {lastMessageTime}
              </Text>
            )}
          </View>

          {/* Last message preview */}
          <Text
            className={cn(
              "text-sm",
              hasUnread ? "text-foreground" : "text-muted-foreground",
            )}
            numberOfLines={1}
          >
            {lastMessagePreview}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
