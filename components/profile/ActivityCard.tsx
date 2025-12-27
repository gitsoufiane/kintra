import * as React from "react";
import { View, Pressable } from "react-native";
import { Text } from "@/components/ui/text";
import { Card } from "@/components/ui/card";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ActivityType, SkillLevel } from "@/types";

interface ActivityCardProps {
  activity: ActivityType;
  skillLevel?: SkillLevel;
  onPress?: () => void;
  selected?: boolean;
  className?: string;
}

function getSkillColor(level: SkillLevel): string {
  switch (level) {
    case "beginner":
      return "#3b82f6"; // blue
    case "intermediate":
      return "#f59e0b"; // amber
    case "advanced":
      return "#22c55e"; // green
    default:
      return "#6b7280"; // gray
  }
}

function ActivityCard({
  activity,
  skillLevel,
  onPress,
  selected,
  className,
}: ActivityCardProps) {
  const activityInfo = ACTIVITIES.find((a) => a.type === activity);
  const skillInfo = skillLevel
    ? SKILL_LEVELS.find((s) => s.value === skillLevel)
    : null;

  if (!activityInfo) return null;

  const content = (
    <Card
      className={cn(
        "items-center p-4",
        selected && "border-primary bg-primary/10",
        className,
      )}
    >
      {/* Large Emoji */}
      <Text className="text-4xl">{activityInfo.emoji}</Text>

      {/* Activity Name */}
      <Text className="mt-2 font-medium text-foreground">
        {activityInfo.label}
      </Text>

      {/* Skill Level Badge */}
      {skillInfo && (
        <View
          className="mt-2 rounded-full px-2.5 py-0.5"
          style={{ backgroundColor: `${getSkillColor(skillLevel!)}20` }}
        >
          <Text
            className="text-xs font-medium"
            style={{ color: getSkillColor(skillLevel!) }}
          >
            {skillInfo.label}
          </Text>
        </View>
      )}
    </Card>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="flex-1">
        {content}
      </Pressable>
    );
  }

  return <View className="flex-1">{content}</View>;
}

export { ActivityCard };
export type { ActivityCardProps };
