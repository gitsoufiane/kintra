import * as React from "react";
import { View, Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface SettingsRowProps {
  icon?: React.ReactNode;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  rightElement?: React.ReactNode;
  destructive?: boolean;
  className?: string;
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  showChevron = true,
  rightElement,
  destructive = false,
  className,
}: SettingsRowProps) {
  const content = (
    <View
      className={cn(
        "flex-row items-center justify-between bg-card p-4",
        className,
      )}
    >
      <View className="flex-row items-center gap-3">
        {icon && (
          <View className={cn(destructive && "text-destructive")}>{icon}</View>
        )}
        <Text className={cn("text-base", destructive && "text-destructive")}>
          {label}
        </Text>
      </View>

      <View className="flex-row items-center gap-2">
        {value && <Text className="text-muted-foreground">{value}</Text>}
        {rightElement}
        {showChevron && onPress && (
          <ChevronRight
            size={20}
            className={cn(
              "text-muted-foreground",
              destructive && "text-destructive",
            )}
          />
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className="active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

export { SettingsRow };
export type { SettingsRowProps };
