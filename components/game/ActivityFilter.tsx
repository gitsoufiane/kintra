import { ScrollView, Pressable, View } from "react-native";
import { cn } from "@/lib/utils";
import { Text } from "@/components/ui/text";
import { ACTIVITIES } from "@/lib/constants";
import { ActivityType } from "@/types";

interface ActivityFilterProps {
  selected: ActivityType | null; // null = All
  onChange: (activity: ActivityType | null) => void;
  className?: string;
}

export function ActivityFilter({
  selected,
  onChange,
  className,
}: ActivityFilterProps) {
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
            All
          </Text>
        </Pressable>

        {/* Activity options */}
        {ACTIVITIES.map((activity) => {
          const isSelected = selected === activity.type;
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
    </View>
  );
}
