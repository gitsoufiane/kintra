import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ACTIVITIES } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/date";
import { ReceivedRequest } from "@/lib/queries/api/participants";
import { ActivityType } from "@/types";

interface ReceivedRequestCardProps {
  request: ReceivedRequest;
  onAccept: () => void;
  onReject: () => void;
  isAccepting?: boolean;
  isRejecting?: boolean;
}

const getActivityEmoji = (type: ActivityType): string => {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
};

const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export function ReceivedRequestCard({
  request,
  onAccept,
  onReject,
  isAccepting,
  isRejecting,
}: ReceivedRequestCardProps) {
  const router = useRouter();
  const isProcessing = isAccepting || isRejecting;

  const handlePress = () => {
    router.push(`/hangout/${request.game_id}`);
  };

  return (
    <Pressable onPress={handlePress}>
      <Card className="mb-3">
        <CardContent className="p-4">
          {/* Requester info row */}
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center gap-3">
              <Avatar className="size-10">
                {request.participant.avatar_url ? (
                  <AvatarImage
                    source={{ uri: request.participant.avatar_url }}
                  />
                ) : null}
                <AvatarFallback>
                  <Text className="text-sm font-medium">
                    {getInitials(request.participant.display_name)}
                  </Text>
                </AvatarFallback>
              </Avatar>
              <View className="flex-1">
                <Text variant="p" className="font-semibold" numberOfLines={1}>
                  {request.participant.display_name}
                </Text>
                <Text variant="small" className="text-muted-foreground">
                  {formatRelativeTime(request.created_at)}
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#9ca3af" />
          </View>

          {/* Game info */}
          <View className="mt-3 flex-row items-center gap-2 rounded-lg bg-muted/50 p-2">
            <Text className="text-base">
              {getActivityEmoji(request.game.activity_type)}
            </Text>
            <Text variant="small" className="flex-1" numberOfLines={1}>
              {request.game.title}
            </Text>
          </View>

          {/* Actions */}
          <View className="mt-4 flex-row gap-3">
            <Button
              variant="default"
              size="sm"
              className="flex-1"
              onPress={onAccept}
              disabled={isProcessing}
            >
              <ButtonText variant="default">
                {isAccepting ? "Accepting..." : "Accept"}
              </ButtonText>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onPress={onReject}
              disabled={isProcessing}
            >
              <ButtonText variant="outline">
                {isRejecting ? "Rejecting..." : "Reject"}
              </ButtonText>
            </Button>
          </View>
        </CardContent>
      </Card>
    </Pressable>
  );
}
