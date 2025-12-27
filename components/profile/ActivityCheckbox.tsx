import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ActivityType, SkillLevel } from "@/types";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ActivityCheckboxProps {
  activity: ActivityType;
  checked: boolean;
  onToggle: (activity: ActivityType) => void;
  skillLevel?: SkillLevel;
  onSkillChange?: (activity: ActivityType, level: SkillLevel) => void;
  disabled?: boolean;
}

export function ActivityCheckbox({
  activity,
  checked,
  onToggle,
  skillLevel,
  onSkillChange,
  disabled = false,
}: ActivityCheckboxProps) {
  const activityInfo = ACTIVITIES.find((a) => a.type === activity);

  if (!activityInfo) return null;

  return (
    <View
      className={cn(
        "rounded-lg border",
        checked ? "border-primary bg-primary/5" : "border-border bg-card",
        disabled && "opacity-50",
      )}
    >
      <Pressable
        onPress={() => onToggle(activity)}
        disabled={disabled}
        className="flex-row items-center gap-3 p-3"
      >
        <Checkbox
          checked={checked}
          onCheckedChange={() => onToggle(activity)}
          disabled={disabled}
        />
        <Text className="text-lg">{activityInfo.emoji}</Text>
        <Label className="flex-1">{activityInfo.label}</Label>
      </Pressable>

      {/* Inline skill level picker when checked */}
      {checked && onSkillChange && (
        <View className="flex-row gap-2 border-t border-border px-3 py-2">
          {SKILL_LEVELS.map((level) => (
            <Pressable
              key={level.value}
              onPress={() => onSkillChange(activity, level.value)}
              disabled={disabled}
              className={cn(
                "flex-1 items-center rounded-md py-1.5",
                skillLevel === level.value
                  ? "bg-primary"
                  : "bg-muted",
              )}
            >
              <Text
                className={cn(
                  "text-xs font-medium",
                  skillLevel === level.value
                    ? "text-primary-foreground"
                    : "text-muted-foreground",
                )}
              >
                {level.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

interface SkillLevelData {
  activity_type: ActivityType;
  skill_level: SkillLevel;
}

interface ActivityCheckboxGroupProps {
  selectedActivities: ActivityType[];
  onToggle: (activity: ActivityType) => void;
  skillLevels?: SkillLevelData[];
  onSkillChange?: (activity: ActivityType, level: SkillLevel) => void;
  disabled?: boolean;
}

export function ActivityCheckboxGroup({
  selectedActivities,
  onToggle,
  skillLevels,
  onSkillChange,
  disabled = false,
}: ActivityCheckboxGroupProps) {
  return (
    <View className="gap-2">
      {ACTIVITIES.map((activity) => {
        const currentSkill = skillLevels?.find(
          (s) => s.activity_type === activity.type,
        );
        return (
          <ActivityCheckbox
            key={activity.type}
            activity={activity.type}
            checked={selectedActivities.includes(activity.type)}
            onToggle={onToggle}
            skillLevel={currentSkill?.skill_level}
            onSkillChange={onSkillChange}
            disabled={disabled}
          />
        );
      })}
    </View>
  );
}
