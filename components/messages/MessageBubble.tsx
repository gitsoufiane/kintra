import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/date";
import { MessageWithSender } from "@/types";

interface MessageBubbleProps {
  message: MessageWithSender;
  isOwnMessage: boolean;
  showAvatar?: boolean;
}

const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export function MessageBubble({
  message,
  isOwnMessage,
  showAvatar = false,
}: MessageBubbleProps) {
  return (
    <View
      className={cn(
        "mb-2 flex-row items-end gap-2",
        isOwnMessage ? "justify-end" : "justify-start",
      )}
    >
      {/* Avatar for other users (left side) */}
      {!isOwnMessage && showAvatar && (
        <Avatar className="size-8">
          {message.sender.avatar_url ? (
            <AvatarImage source={{ uri: message.sender.avatar_url }} />
          ) : null}
          <AvatarFallback>
            <Text className="text-xs font-medium">
              {getInitials(message.sender.display_name)}
            </Text>
          </AvatarFallback>
        </Avatar>
      )}

      {/* Spacer when no avatar but showAvatar is true (for alignment) */}
      {!isOwnMessage && showAvatar === false && <View className="w-8" />}

      {/* Message bubble */}
      <View
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2",
          isOwnMessage ? "rounded-br-sm bg-primary" : "rounded-bl-sm bg-muted",
        )}
      >
        {/* Sender name for group chats */}
        {!isOwnMessage && showAvatar && (
          <Text className="mb-1 text-xs font-medium text-muted-foreground">
            {message.sender.display_name}
          </Text>
        )}

        {/* Message content */}
        <Text
          className={cn(
            "text-base",
            isOwnMessage ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {message.content}
        </Text>

        {/* Timestamp */}
        <Text
          className={cn(
            "mt-1 text-xs",
            isOwnMessage
              ? "text-primary-foreground/70"
              : "text-muted-foreground",
          )}
        >
          {formatTime(message.created_at)}
        </Text>
      </View>
    </View>
  );
}
