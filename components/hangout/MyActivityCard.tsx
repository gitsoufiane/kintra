import { View } from "react-native";
import { useRouter } from "expo-router";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ACTIVITIES } from "@/lib/constants";
import { formatGameDate } from "@/lib/date";
import { MyCreatedGame } from "@/lib/queries/api/games";
import { ActivityType, GameStatus } from "@/types";

interface MyActivityCardProps {
  game: MyCreatedGame;
  onCancel: () => void;
  isCancelling?: boolean;
}

const getActivityEmoji = (type: ActivityType): string => {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
};

const getStatusBadgeVariant = (
  status: GameStatus,
): "success" | "warning" | "destructive" | "secondary" => {
  switch (status) {
    case "open":
      return "success";
    case "full":
      return "warning";
    case "cancelled":
      return "destructive";
    default:
      return "secondary";
  }
};

const getStatusLabel = (status: GameStatus): string => {
  switch (status) {
    case "open":
      return "Open";
    case "full":
      return "Full";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
};

export function MyActivityCard({
  game,
  onCancel,
  isCancelling,
}: MyActivityCardProps) {
  const router = useRouter();

  const handleEdit = () => {
    router.push(`/hangout/${game.id}/edit`);
  };

  const isCancelled = game.status === "cancelled";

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
            <Badge variant={getStatusBadgeVariant(game.status)}>
              <Text className="text-xs">{getStatusLabel(game.status)}</Text>
            </Badge>
          </View>

          {/* Date and time */}
          <Text variant="muted" className="mt-2">
            {formatGameDate(game.scheduled_at)}
          </Text>

          {/* Players count */}
          <View className="mt-2 flex-row items-center gap-3">
            <Text variant="small" className="text-muted-foreground">
              {game.current_players}/{game.max_players} players
            </Text>
            {game.pending_count > 0 && (
              <Badge variant="warning">
                <Text className="text-xs">{game.pending_count} pending</Text>
              </Badge>
            )}
          </View>

          {/* Actions */}
          {!isCancelled && (
            <View className="mt-4 flex-row gap-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onPress={handleEdit}
              >
                <ButtonText variant="outline">Edit</ButtonText>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="flex-1"
                onPress={onCancel}
                disabled={isCancelling}
              >
                <ButtonText variant="destructive">
                  {isCancelling ? "Cancelling..." : "Cancel"}
                </ButtonText>
              </Button>
            </View>
          )}
        </CardContent>
    </Card>
  );
}
