import * as React from "react";
import { ScrollView, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ActivityType, ProfileSkillLevel } from "@/types";

interface ActivityBadgeListProps {
  activities: ActivityType[];
  skillLevels?: ProfileSkillLevel[];
  showEmoji?: boolean;
  size?: "sm" | "default";
  className?: string;
}

function ActivityBadgeList({
  activities,
  skillLevels,
  showEmoji = true,
  size = "default",
  className,
}: ActivityBadgeListProps) {
  if (activities.length === 0) {
    return (
      <View className={cn("py-2", className)}>
        <Text variant="muted">No activities selected</Text>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-3"
      className={className}
    >
      {activities.map((activity) => {
        const activityInfo = ACTIVITIES.find((a) => a.type === activity);
        if (!activityInfo) return null;

        const skillLevel = skillLevels?.find(
          (s) => s.activity_type === activity,
        );
        const skillInfo = skillLevel
          ? SKILL_LEVELS.find((s) => s.value === skillLevel.skill_level)
          : null;

        return (
          <View key={activity} className="items-center">
            <Badge
              variant="secondary"
              className={cn(size === "sm" && "px-2 py-0.5")}
            >
              <Text className={cn(size === "sm" ? "text-xs" : "text-sm")}>
                {showEmoji && `${activityInfo.emoji} `}
                {activityInfo.label}
              </Text>
            </Badge>
            {skillInfo && (
              <Text className="mt-1 text-xs text-muted-foreground">
                {skillInfo.label}
              </Text>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

export { ActivityBadgeList };
export type { ActivityBadgeListProps };
