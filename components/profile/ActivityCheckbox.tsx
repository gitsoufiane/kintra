import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ActivityType } from "@/types";
import { ACTIVITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ActivityCheckboxProps {
  activity: ActivityType;
  checked: boolean;
  onToggle: (activity: ActivityType) => void;
  disabled?: boolean;
}

export function ActivityCheckbox({
  activity,
  checked,
  onToggle,
  disabled = false,
}: ActivityCheckboxProps) {
  const activityInfo = ACTIVITIES.find((a) => a.type === activity);

  if (!activityInfo) return null;

  return (
    <Pressable
      onPress={() => onToggle(activity)}
      disabled={disabled}
      className={cn(
        "flex-row items-center gap-3 rounded-lg border p-3",
        checked ? "border-primary bg-primary/10" : "border-border bg-card",
        disabled && "opacity-50",
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={() => onToggle(activity)}
        disabled={disabled}
      />
      <Text className="text-lg">{activityInfo.emoji}</Text>
      <Label className="flex-1">{activityInfo.label}</Label>
    </Pressable>
  );
}

interface ActivityCheckboxGroupProps {
  selectedActivities: ActivityType[];
  onToggle: (activity: ActivityType) => void;
  disabled?: boolean;
}

export function ActivityCheckboxGroup({
  selectedActivities,
  onToggle,
  disabled = false,
}: ActivityCheckboxGroupProps) {
  return (
    <View className="gap-2">
      {ACTIVITIES.map((activity) => (
        <ActivityCheckbox
          key={activity.type}
          activity={activity.type}
          checked={selectedActivities.includes(activity.type)}
          onToggle={onToggle}
          disabled={disabled}
        />
      ))}
    </View>
  );
}
