import { useEffect, useRef } from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, MapPin } from "lucide-react-native";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { TimeRemainingBadge } from "./TimeRemainingBadge";
import { ACTIVITIES } from "@/lib/constants";
import { formatGameDate, formatRelativeTime } from "@/lib/date";
import { scheduleGameReminder } from "@/lib/notifications";
import { JoinedGame } from "@/lib/queries/api/games";
import { ActivityType, ParticipantStatus } from "@/types";

interface SentRequestCardProps {
  request: JoinedGame;
  onCancel: () => void;
  isCancelling?: boolean;
}

const getActivityEmoji = (type: ActivityType): string => {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
};

const getStatusBadgeVariant = (
  status: ParticipantStatus,
): "success" | "warning" | "destructive" | "secondary" => {
  switch (status) {
    case "pending":
      return "warning";
    case "accepted":
      return "success";
    case "rejected":
      return "destructive";
    default:
      return "secondary";
  }
};

const getStatusLabel = (status: ParticipantStatus): string => {
  switch (status) {
    case "pending":
      return "Pending";
    case "accepted":
      return "Accepted";
    case "rejected":
      return "Rejected";
    default:
      return status;
  }
};

const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export function SentRequestCard({
  request,
  onCancel,
  isCancelling,
}: SentRequestCardProps) {
  const router = useRouter();
  const canCancel = request.status === "pending";
  const hasScheduledReminder = useRef(false);

  // Schedule reminder when request is accepted
  useEffect(() => {
    const isAccepted = request.status === "accepted";
    const isInFuture = new Date(request.game.scheduled_at) > new Date();

    if (isAccepted && isInFuture && !hasScheduledReminder.current) {
      hasScheduledReminder.current = true;
      scheduleGameReminder(request.game);
    }
  }, [request.status, request.game]);

  const handlePress = () => {
    router.push(`/hangout/${request.game.id}`);
  };

  return (
    <Pressable onPress={handlePress}>
      <Card className="mb-3">
        <CardContent className="p-4">
          {/* Header: Game info + status */}
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center gap-2">
              <Text className="text-xl">
                {getActivityEmoji(request.game.activity_type)}
              </Text>
              <Text
                variant="large"
                className="flex-1 font-semibold"
                numberOfLines={1}
              >
                {request.game.title}
              </Text>
            </View>
            <Badge variant={getStatusBadgeVariant(request.status)}>
              <Text className="text-xs">{getStatusLabel(request.status)}</Text>
            </Badge>
          </View>

          {/* Date and time */}
          <View className="mt-2 flex-row items-center gap-2">
            <Text variant="muted">
              {formatGameDate(request.game.scheduled_at)}
            </Text>
            {request.status === "accepted" && <Text variant="muted">•</Text>}
            {request.status === "accepted" && (
              <TimeRemainingBadge scheduledAt={request.game.scheduled_at} />
            )}
          </View>

          {/* Location */}
          <View className="mt-1 flex-row items-center gap-1">
            <MapPin size={14} color="#9ca3af" />
            <Text
              variant="small"
              className="flex-1 text-muted-foreground"
              numberOfLines={1}
            >
              {request.game.location_name}
            </Text>
          </View>

          {/* Creator info */}
          <View className="mt-3 flex-row items-center gap-2 rounded-lg bg-muted/50 p-2">
            <Avatar className="size-6">
              {request.game.creator?.avatar_url && (
                <AvatarImage
                  source={{ uri: request.game.creator.avatar_url }}
                />
              )}
              <AvatarFallback>
                <Text className="text-xs">
                  {request.game.creator?.display_name
                    ? getInitials(request.game.creator.display_name)
                    : "?"}
                </Text>
              </AvatarFallback>
            </Avatar>
            <Text variant="small" className="flex-1">
              Hosted by {request.game.creator?.display_name || "Unknown"}
            </Text>
            <ChevronRight size={16} color="#9ca3af" />
          </View>

          {/* Request sent time */}
          <Text variant="small" className="mt-2 text-muted-foreground">
            Requested {formatRelativeTime(request.created_at)}
          </Text>

          {/* Cancel button for pending requests */}
          {canCancel && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onPress={(e) => {
                e.stopPropagation();
                onCancel();
              }}
              disabled={isCancelling}
            >
              <ButtonText variant="outline">
                {isCancelling ? "Cancelling..." : "Cancel Request"}
              </ButtonText>
            </Button>
          )}

          {/* View Game CTA for accepted requests */}
          {request.status === "accepted" && (
            <View className="mt-4 flex-row items-center justify-end">
              <Text variant="small" className="font-medium text-primary">
                View Game
              </Text>
              <ChevronRight size={16} className="ml-1 text-primary" />
            </View>
          )}
        </CardContent>
      </Card>
    </Pressable>
  );
}
