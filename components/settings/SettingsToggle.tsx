import * as React from "react";
import { View, Switch, Platform } from "react-native";

import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface SettingsToggleProps {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  className?: string;
}

function SettingsToggle({
  icon,
  label,
  description,
  value,
  onValueChange,
  disabled = false,
  className,
}: SettingsToggleProps) {
  return (
    <View
      className={cn(
        "flex-row items-center justify-between bg-card p-4",
        className,
      )}
    >
      <View className="flex-1 flex-row items-center gap-3">
        {icon}
        <View className="flex-1">
          <Text className="text-base">{label}</Text>
          {description && (
            <Text className="text-sm text-muted-foreground">{description}</Text>
          )}
        </View>
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{
          false: Platform.OS === "ios" ? "#e5e7eb" : "#9ca3af",
          true: "#22c55e",
        }}
        thumbColor={
          Platform.OS === "android"
            ? value
              ? "#16a34a"
              : "#f4f4f5"
            : undefined
        }
        ios_backgroundColor="#e5e7eb"
      />
    </View>
  );
}

export { SettingsToggle };
export type { SettingsToggleProps };
