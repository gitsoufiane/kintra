import { View } from "react-native";
import { useRouter } from "expo-router";
import { MapPin, Users } from "lucide-react-native";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ACTIVITIES } from "@/lib/constants";
import { formatGameDate } from "@/lib/date";
import {
  getDisplayStatus,
  getStatusBadgeVariant,
  getStatusLabel,
  getAvailableCreatorActions,
} from "@/lib/gameStatus";
import { TimeRemainingBadge } from "./TimeRemainingBadge";
import { MyCreatedGame } from "@/lib/queries/api/games";
import { ActivityType } from "@/types";

interface MyActivityCardProps {
  game: MyCreatedGame;
  onCancel: () => void;
  onClose?: () => void;
  onReopen?: () => void;
  onMarkComplete?: () => void;
  onViewParticipants?: () => void;
  isCancelling?: boolean;
  isClosing?: boolean;
  isReopening?: boolean;
  isCompleting?: boolean;
}

const getActivityEmoji = (type: ActivityType): string => {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
};

export function MyActivityCard({
  game,
  onCancel,
  onClose,
  onReopen,
  onMarkComplete,
  onViewParticipants,
  isCancelling,
  isClosing,
  isReopening,
  isCompleting,
}: MyActivityCardProps) {
  const router = useRouter();
  const displayStatus = getDisplayStatus(game);
  const actions = getAvailableCreatorActions(game);
  const isProcessing = isCancelling || isClosing || isReopening || isCompleting;

  const handleEdit = () => {
    router.push(`/hangout/${game.id}/edit`);
  };

  const handleViewParticipants = () => {
    if (onViewParticipants) {
      onViewParticipants();
    } else {
      // Default: navigate to game details
      router.push(`/hangout/${game.id}`);
    }
  };

  return (
    <Card className="mb-3">
      <CardContent className="p-4">
        {/* Header row: emoji + title + status */}
        <View className="flex-row items-center justify-between">
          <View className="flex-1 flex-row items-center gap-2">
            <Text className="text-xl">
              {getActivityEmoji(game.activity_type)}
            </Text>
            <Text
              variant="large"
              className="flex-1 font-semibold"
              numberOfLines={1}
            >
              {game.title}
            </Text>
          </View>
          <Badge variant={getStatusBadgeVariant(displayStatus)}>
            <Text className="text-xs">{getStatusLabel(displayStatus)}</Text>
          </Badge>
        </View>

        {/* Date and time */}
        <Text variant="muted" className="mt-2">
          {formatGameDate(game.scheduled_at)}
        </Text>

        {/* Time remaining */}
        <TimeRemainingBadge scheduledAt={game.scheduled_at} className="mt-1" />

        {/* Location */}
        <View className="mt-2 flex-row items-center gap-1">
          <MapPin size={14} color="#9ca3af" />
          <Text
            variant="small"
            className="flex-1 text-muted-foreground"
            numberOfLines={1}
          >
            {game.location_name}
          </Text>
        </View>

        {/* Players count + pending + view participants */}
        <View className="mt-3 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Text variant="small" className="text-muted-foreground">
              {game.current_players}/{game.max_players} players
            </Text>
            {game.pending_count > 0 && (
              <Badge variant="warning">
                <Text className="text-xs">{game.pending_count} pending</Text>
              </Badge>
            )}
          </View>
          <Button
            variant="ghost"
            size="sm"
            onPress={handleViewParticipants}
            className="flex-row items-center gap-1"
          >
            <Users size={14} color="#6b7280" />
            <ButtonText variant="ghost" className="text-xs">
              View
            </ButtonText>
          </Button>
        </View>

        {/* Primary Actions Row */}
        {(actions.canEdit || actions.canCancel) && (
          <View className="mt-4 flex-row gap-3">
            {actions.canEdit && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onPress={handleEdit}
                disabled={isProcessing}
              >
                <ButtonText variant="outline">Edit</ButtonText>
              </Button>
            )}
            {actions.canCancel && (
              <Button
                variant="destructive"
                size="sm"
                className="flex-1"
                onPress={onCancel}
                disabled={isProcessing}
              >
                <ButtonText variant="destructive">
                  {isCancelling ? "Cancelling..." : "Cancel"}
                </ButtonText>
              </Button>
            )}
          </View>
        )}

        {/* Secondary Actions Row */}
        {(actions.canClose || actions.canReopen || actions.canMarkComplete) && (
          <View className="mt-2 flex-row gap-3">
            {actions.canClose && onClose && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onPress={onClose}
                disabled={isProcessing}
              >
                <ButtonText variant="outline">
                  {isClosing ? "Closing..." : "Close to New"}
                </ButtonText>
              </Button>
            )}
            {actions.canReopen && onReopen && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onPress={onReopen}
                disabled={isProcessing}
              >
                <ButtonText variant="outline">
                  {isReopening ? "Reopening..." : "Reopen"}
                </ButtonText>
              </Button>
            )}
            {actions.canMarkComplete &&
              onMarkComplete &&
              displayStatus !== "completed" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onPress={onMarkComplete}
                  disabled={isProcessing}
                >
                  <ButtonText variant="outline">
                    {isCompleting ? "Completing..." : "Mark Complete"}
                  </ButtonText>
                </Button>
              )}
          </View>
        )}
      </CardContent>
    </Card>
  );
}
