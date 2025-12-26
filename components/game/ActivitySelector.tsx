import * as React from "react";
import { ScrollView, Pressable, View } from "react-native";
import { cn } from "@/lib/utils";
import { Text } from "@/components/ui/text";
import { ACTIVITIES } from "@/lib/constants";
import { ActivityType } from "@/types";

interface ActivitySelectorProps {
  value: ActivityType | null;
  onChange: (activity: ActivityType) => void;
  error?: string;
  className?: string;
}

export function ActivitySelector({
  value,
  onChange,
  error,
  className,
}: ActivitySelectorProps) {
  return (
    <View className={className}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 pb-1"
      >
        {ACTIVITIES.map((activity) => {
          const isSelected = value === activity.type;
          return (
            <Pressable
              key={activity.type}
              onPress={() => onChange(activity.type)}
              className={cn(
                "flex-row items-center gap-1.5 rounded-full border px-3 py-2",
                "active:opacity-70",
                isSelected
                  ? "border-primary bg-primary"
                  : "border-input bg-background",
              )}
            >
              <Text className="text-base">{activity.emoji}</Text>
              <Text
                className={cn(
                  "text-sm font-medium",
                  isSelected ? "text-primary-foreground" : "text-foreground",
                )}
              >
                {activity.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {error && (
        <Text className="mt-1.5 text-sm text-destructive">{error}</Text>
      )}
    </View>
  );
}
