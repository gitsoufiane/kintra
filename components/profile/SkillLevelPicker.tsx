import { View, Pressable } from "react-native";
import { ChevronDown, Check } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { ActivityType, SkillLevel } from "@/types";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useState } from "react";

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
  const [isOpen, setIsOpen] = useState(false);
  const activityInfo = ACTIVITIES.find((a) => a.type === activity);
  const selectedLevel = SKILL_LEVELS.find((s) => s.value === value);

  if (!activityInfo) return null;

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Text className="text-lg">{activityInfo.emoji}</Text>
        <Text className="font-medium">{activityInfo.label}</Text>
      </View>

      <View className="relative">
        <Pressable
          onPress={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "flex-row items-center justify-between rounded-lg border border-border bg-card px-4 py-3",
            disabled && "opacity-50",
          )}
        >
          <Text>{selectedLevel?.label || "Select level"}</Text>
          <ChevronDown
            size={20}
            color="#888"
            style={{
              transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
            }}
          />
        </Pressable>

        {isOpen && (
          <View className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg border border-border bg-card shadow-lg">
            {SKILL_LEVELS.map((level) => (
              <Pressable
                key={level.value}
                onPress={() => {
                  onChange(level.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex-row items-center justify-between px-4 py-3",
                  level.value === value && "bg-primary/10",
                )}
              >
                <View>
                  <Text className="font-medium">{level.label}</Text>
                  <Text className="text-sm text-muted-foreground">
                    {level.description}
                  </Text>
                </View>
                {level.value === value && <Check size={20} color="#22c55e" />}
              </Pressable>
            ))}
          </View>
        )}
      </View>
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
