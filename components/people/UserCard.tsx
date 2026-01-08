import { Pressable, View } from "react-native";
import { MapPin } from "lucide-react-native";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { formatApproximateDistance } from "@/lib/location";
import { UserWithDistance } from "@/lib/queries/api/people";
import { ActivityType, SkillLevel } from "@/types";
import { ConnectButton } from "./ConnectButton";

interface UserCardProps {
  user: UserWithDistance;
  onPress: () => void;
}

function getActivityEmoji(type: ActivityType): string {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
}

function getSkillLevelLabel(level: SkillLevel): string {
  return SKILL_LEVELS.find((s) => s.value === level)?.label || level;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UserCard({ user, onPress }: UserCardProps) {
  // Get the user's primary activity (first preferred activity with a skill level)
  const primarySkillLevel = user.skill_levels?.find((sl) =>
    user.preferred_activities?.includes(sl.activity_type),
  );

  const primaryActivity = primarySkillLevel?.activity_type;
  const primarySkill = primarySkillLevel?.skill_level;

  return (
    <Pressable onPress={onPress}>
      <Card className="mb-3">
        <CardContent className="p-4">
          <View className="flex-row items-center gap-3">
            {/* Avatar */}
            <Avatar className="size-14">
              {user.avatar_url ? (
                <AvatarImage source={{ uri: user.avatar_url }} />
              ) : null}
              <AvatarFallback>
                <Text className="text-lg font-semibold text-muted-foreground">
                  {getInitials(user.display_name)}
                </Text>
              </AvatarFallback>
            </Avatar>

            {/* User info */}
            <View className="flex-1">
              {/* Name */}
              <Text variant="large" className="font-semibold" numberOfLines={1}>
                {user.display_name}
              </Text>

              {/* Primary activity with skill level */}
              {primaryActivity && primarySkill && (
                <View className="mt-1 flex-row items-center gap-1">
                  <Text>{getActivityEmoji(primaryActivity)}</Text>
                  <Badge variant="secondary" className="px-2 py-0.5">
                    <Text className="text-xs">
                      {getSkillLevelLabel(primarySkill)}
                    </Text>
                  </Badge>
                </View>
              )}

              {/* Distance */}
              <View className="mt-1 flex-row items-center gap-1">
                <MapPin size={12} className="text-muted-foreground" />
                <Text variant="small" className="text-muted-foreground">
                  {formatApproximateDistance(user.distance)} away
                </Text>
              </View>
            </View>

            {/* Connection button */}
            <View>
              <ConnectButton userId={user.id} compact />
            </View>
          </View>
        </CardContent>
      </Card>
    </Pressable>
  );
}
