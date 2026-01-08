import { ScrollView, Pressable, View } from "react-native";
import { cn } from "@/lib/utils";
import { Text } from "@/components/ui/text";
import { SKILL_LEVELS } from "@/lib/constants";
import { SkillLevel } from "@/types";

interface SkillLevelFilterProps {
  selected: SkillLevel | null; // null = All
  onChange: (skillLevel: SkillLevel | null) => void;
  className?: string;
}

export function SkillLevelFilter({
  selected,
  onChange,
  className,
}: SkillLevelFilterProps) {
  return (
    <View className={className}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 pb-1"
      >
        {/* All option */}
        <Pressable
          onPress={() => onChange(null)}
          className={cn(
            "flex-row items-center gap-1.5 rounded-full border px-3 py-2",
            "active:opacity-70",
            selected === null
              ? "border-primary bg-primary"
              : "border-input bg-background",
          )}
        >
          <Text
            className={cn(
              "text-sm font-medium",
              selected === null ? "text-primary-foreground" : "text-foreground",
            )}
          >
            All Levels
          </Text>
        </Pressable>

        {/* Skill level options */}
        {SKILL_LEVELS.map((level) => {
          const isSelected = selected === level.value;
          return (
            <Pressable
              key={level.value}
              onPress={() => onChange(level.value)}
              className={cn(
                "flex-row items-center gap-1.5 rounded-full border px-3 py-2",
                "active:opacity-70",
                isSelected
                  ? "border-primary bg-primary"
                  : "border-input bg-background",
              )}
            >
              <Text
                className={cn(
                  "text-sm font-medium",
                  isSelected ? "text-primary-foreground" : "text-foreground",
                )}
              >
                {level.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
