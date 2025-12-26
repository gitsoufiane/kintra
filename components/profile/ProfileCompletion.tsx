import * as React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Text } from "@/components/ui/text";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Profile } from "@/types";

interface ProfileCompletionProps {
  profile: Profile;
  className?: string;
}

function calculateCompletion(profile: Profile): {
  percentage: number;
  missingItems: string[];
} {
  const items = [
    {
      weight: 20,
      filled: !!profile.display_name && profile.display_name.length >= 2,
      label: "Display name",
    },
    {
      weight: 20,
      filled: !!profile.avatar_url,
      label: "Profile photo",
    },
    {
      weight: 20,
      filled: !!profile.bio && profile.bio.length > 0,
      label: "Bio",
    },
    {
      weight: 15,
      filled: !!profile.phone_number && profile.phone_number.length > 0,
      label: "Phone number",
    },
    {
      weight: 15,
      filled:
        !!profile.preferred_activities &&
        profile.preferred_activities.length > 0,
      label: "Preferred activities",
    },
    {
      weight: 10,
      filled:
        !!profile.skill_levels &&
        profile.skill_levels.length > 0 &&
        profile.skill_levels.length >=
          (profile.preferred_activities?.length || 0),
      label: "Skill levels",
    },
  ];

  const percentage = items.reduce(
    (acc, item) => acc + (item.filled ? item.weight : 0),
    0,
  );

  const missingItems = items
    .filter((item) => !item.filled)
    .map((item) => item.label);

  return { percentage, missingItems };
}

function ProfileCompletion({ profile, className }: ProfileCompletionProps) {
  const router = useRouter();
  const { percentage, missingItems } = calculateCompletion(profile);

  // Don't show if profile is complete
  if (percentage === 100) {
    return null;
  }

  const getProgressColor = () => {
    if (percentage >= 80) return "bg-success";
    if (percentage >= 50) return "bg-warning";
    return "bg-primary";
  };

  return (
    <Pressable onPress={() => router.push("/profile/edit")}>
      <Card className={cn("p-4", className)}>
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="font-medium">Complete your profile</Text>
          <Text className="text-sm text-muted-foreground">{percentage}%</Text>
        </View>

        {/* Progress bar */}
        <View className="mb-3 h-2 overflow-hidden rounded-full bg-muted">
          <View
            className={cn("h-full rounded-full", getProgressColor())}
            style={{ width: `${percentage}%` }}
          />
        </View>

        {/* Missing items hint */}
        {missingItems.length > 0 && (
          <Text className="text-sm text-muted-foreground">
            Add: {missingItems.slice(0, 2).join(", ")}
            {missingItems.length > 2 && ` +${missingItems.length - 2} more`}
          </Text>
        )}
      </Card>
    </Pressable>
  );
}

export { ProfileCompletion };
export type { ProfileCompletionProps };
