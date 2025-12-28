import * as React from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SKILL_LEVELS } from "@/lib/constants";
import { SkillLevel } from "@/types";

interface SkillLevelSelectorProps {
  value: SkillLevel | undefined;
  onChange: (level: SkillLevel) => void;
  error?: string;
  className?: string;
}

export function SkillLevelSelector({
  value,
  onChange,
  error,
  className,
}: SkillLevelSelectorProps) {
  const segments = SKILL_LEVELS.map((level) => ({
    label: level.label,
    value: level.value,
  }));

  return (
    <View className={className}>
      <SegmentedControl
        segments={segments}
        value={value || ""}
        onChange={(val) => onChange(val as SkillLevel)}
      />
      {error && (
        <Text className="mt-1.5 text-sm text-destructive">{error}</Text>
      )}
    </View>
  );
}
