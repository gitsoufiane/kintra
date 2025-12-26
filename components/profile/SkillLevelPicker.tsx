import { View, Pressable } from "react-native";
import { Text } from "@/components/ui/text";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ActivityType, SkillLevel } from "@/types";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SkillLevelPickerProps {
  activity: ActivityType;
  value: SkillLevel;
  onChange: (level: SkillLevel) => void;
  disabled?: boolean;
}

export function SkillLevelPicker({
  activity,
  value,
  onChange,
  disabled = false,
}: SkillLevelPickerProps) {
  const activityInfo = ACTIVITIES.find((a) => a.type === activity);

  if (!activityInfo) return null;

  return (
    <View className={cn("gap-3", disabled && "opacity-50")}>
      {/* Activity header */}
      <View className="flex-row items-center gap-2">
        <Text className="text-lg">{activityInfo.emoji}</Text>
        <Text className="font-medium">{activityInfo.label}</Text>
      </View>

      {/* Inline radio buttons */}
      <RadioGroup
        value={value}
        onValueChange={(val) => onChange(val as SkillLevel)}
        disabled={disabled}
        className="flex-row gap-4"
      >
        {SKILL_LEVELS.map((level) => (
          <Pressable
            key={level.value}
            onPress={() => !disabled && onChange(level.value)}
            className="flex-row items-center gap-2"
          >
            <RadioGroupItem value={level.value} />
            <Text className="text-sm">{level.label}</Text>
          </Pressable>
        ))}
      </RadioGroup>
    </View>
  );
}

interface SkillLevelFormData {
  activity_type: ActivityType;
  skill_level: SkillLevel;
}

interface SkillLevelGroupProps {
  activities: ActivityType[];
  skillLevels: SkillLevelFormData[];
  onSkillChange: (activity: ActivityType, level: SkillLevel) => void;
  disabled?: boolean;
}

export function SkillLevelGroup({
  activities,
  skillLevels,
  onSkillChange,
  disabled = false,
}: SkillLevelGroupProps) {
  return (
    <View className="gap-4">
      {activities.map((activity) => {
        const currentSkill = skillLevels.find(
          (s) => s.activity_type === activity,
        );
        return (
          <SkillLevelPicker
            key={activity}
            activity={activity}
            value={currentSkill?.skill_level || "beginner"}
            onChange={(level) => onSkillChange(activity, level)}
            disabled={disabled}
          />
        );
      })}
    </View>
  );
}
