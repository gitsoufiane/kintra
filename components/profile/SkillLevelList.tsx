import * as React from "react";
import { View, Pressable } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { ChevronRight } from "lucide-react-native";
import { cn } from "@/lib/utils";
import type { ProfileSkillLevel, ActivityType } from "@/types";

interface SkillLevelListProps {
  skillLevels: ProfileSkillLevel[];
  onItemPress?: (activity: ActivityType) => void;
  className?: string;
}

function getSkillBadgeVariant(
  level: string,
): "info" | "warning" | "success" | "secondary" {
  switch (level) {
    case "beginner":
      return "info";
    case "intermediate":
      return "warning";
    case "advanced":
      return "success";
    default:
      return "secondary";
  }
}

function SkillLevelList({
  skillLevels,
  onItemPress,
  className,
}: SkillLevelListProps) {
  if (skillLevels.length === 0) {
    return (
      <View className={cn("py-2", className)}>
        <Text variant="muted">No skill levels set</Text>
      </View>
    );
  }

  return (
    <View className={cn("gap-2", className)}>
      {skillLevels.map((skill) => {
        const activityInfo = ACTIVITIES.find(
          (a) => a.type === skill.activity_type,
        );
        const skillInfo = SKILL_LEVELS.find(
          (s) => s.value === skill.skill_level,
        );

        if (!activityInfo || !skillInfo) return null;

        const Component = onItemPress ? Pressable : View;

        return (
          <Component
            key={skill.id}
            onPress={() => onItemPress?.(skill.activity_type)}
            className={cn(
              "flex-row items-center justify-between rounded-lg bg-card p-3",
              onItemPress && "active:bg-accent",
            )}
          >
            <View className="flex-row items-center gap-3">
              <Text className="text-xl">{activityInfo.emoji}</Text>
              <Text className="font-medium">{activityInfo.label}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Badge variant={getSkillBadgeVariant(skill.skill_level)}>
                <Text>{skillInfo.label}</Text>
              </Badge>
              {onItemPress && (
                <ChevronRight size={16} className="text-muted-foreground" />
              )}
            </View>
          </Component>
        );
      })}
    </View>
  );
}

export { SkillLevelList };
export type { SkillLevelListProps };
