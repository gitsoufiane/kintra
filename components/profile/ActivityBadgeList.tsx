import * as React from "react";
import { ScrollView, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { ActivityCard } from "@/components/profile/ActivityCard";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ActivityType, ProfileSkillLevel } from "@/types";

interface ActivityBadgeListProps {
  activities: ActivityType[];
  skillLevels?: ProfileSkillLevel[];
  showEmoji?: boolean;
  size?: "sm" | "default";
  layout?: "scroll" | "grid";
  className?: string;
}

function ActivityBadgeList({
  activities,
  skillLevels,
  showEmoji = true,
  size = "default",
  layout = "grid",
  className,
}: ActivityBadgeListProps) {
  if (activities.length === 0) {
    return (
      <View className={cn("py-2", className)}>
        <Text variant="muted">No activities selected</Text>
      </View>
    );
  }

  // Grid layout - 2 columns
  if (layout === "grid") {
    // Create pairs of activities for 2-column grid
    const rows: ActivityType[][] = [];
    for (let i = 0; i < activities.length; i += 2) {
      rows.push(activities.slice(i, i + 2));
    }

    return (
      <View className={cn("gap-2", className)}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} className="flex-row gap-2">
            {row.map((activity) => {
              const skillLevel = skillLevels?.find(
                (s) => s.activity_type === activity,
              );
              return (
                <ActivityCard
                  key={activity}
                  activity={activity}
                  skillLevel={skillLevel?.skill_level}
                />
              );
            })}
            {/* Add empty spacer if odd number of items in last row */}
            {row.length === 1 && <View className="flex-1" />}
          </View>
        ))}
      </View>
    );
  }

  // Horizontal scroll layout (original)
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
