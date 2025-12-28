import { Pressable, View } from "react-native";
import { Calendar, MapPin, Users } from "lucide-react-native";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { formatGameDate } from "@/lib/date";
import { formatDistance } from "@/lib/location";
import { GameWithDistance } from "@/lib/queries/api/games";
import { ActivityType, GameStatus, SkillLevel } from "@/types";
import { cn } from "@/lib/utils";

interface GameCardProps {
  game: GameWithDistance;
  onPress: () => void;
}

const getActivityEmoji = (type: ActivityType): string => {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
};

const getSkillLevelLabel = (level: SkillLevel): string => {
  return SKILL_LEVELS.find((s) => s.value === level)?.label || level;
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

export function GameCard({ game, onPress }: GameCardProps) {
  const isAvailable = game.status === "open";

  return (
    <Pressable onPress={onPress} disabled={!isAvailable}>
      <Card className={cn("mb-3", !isAvailable && "opacity-60")}>
        <CardContent className="p-4">
          {/* Header row: emoji + title + status badge */}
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
            {!isAvailable && (
              <Badge variant={getStatusBadgeVariant(game.status)}>
                <Text className="text-xs">{getStatusLabel(game.status)}</Text>
              </Badge>
            )}
          </View>

          {/* Date and time */}
          <View className="mt-2 flex-row items-center gap-2">
            <Calendar size={14} className="text-muted-foreground" />
            <Text variant="muted">{formatGameDate(game.scheduled_at)}</Text>
          </View>

          {/* Location and distance */}
          <View className="mt-1 flex-row items-center gap-2">
            <MapPin size={14} className="text-muted-foreground" />
            <Text variant="muted" numberOfLines={1} className="flex-1">
              {game.location_name}
            </Text>
            <Text variant="small" className="font-medium text-primary">
              {formatDistance(game.distance)}
            </Text>
          </View>

          {/* Players count and skill level */}
          <View className="mt-2 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Users size={14} className="text-muted-foreground" />
              <Text variant="small" className="text-muted-foreground">
                {game.current_players}/{game.max_players} spots
              </Text>
            </View>
            <Badge variant="secondary">
              <Text className="text-xs">
                {getSkillLevelLabel(game.skill_level)}
              </Text>
            </Badge>
          </View>
        </CardContent>
      </Card>
    </Pressable>
  );
}
