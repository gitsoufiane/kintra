import * as React from "react";
import { useEffect, useRef } from "react";
import { View, Pressable, Animated } from "react-native";
import { useRouter } from "expo-router";
import {
  User,
  Camera,
  FileText,
  Phone,
  Activity,
  Award,
  MapPin,
  CheckCircle,
  Circle,
  ChevronRight,
} from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Profile } from "@/types";

interface ProfileCompletionProps {
  profile: Profile;
  className?: string;
  variant?: "compact" | "detailed";
}

interface CompletionItem {
  key: string;
  weight: number;
  filled: boolean;
  label: string;
  icon: React.ReactNode;
}

function calculateCompletion(profile: Profile): {
  percentage: number;
  items: CompletionItem[];
  missingItems: CompletionItem[];
} {
  const iconSize = 16;
  const iconColor = "#6b7280";

  const items: CompletionItem[] = [
    {
      key: "display_name",
      weight: 18,
      filled: !!profile.display_name && profile.display_name.length >= 2,
      label: "Display name",
      icon: <User size={iconSize} color={iconColor} />,
    },
    {
      key: "avatar",
      weight: 18,
      filled: !!profile.avatar_url,
      label: "Profile photo",
      icon: <Camera size={iconSize} color={iconColor} />,
    },
    {
      key: "bio",
      weight: 17,
      filled: !!profile.bio && profile.bio.length > 0,
      label: "Bio",
      icon: <FileText size={iconSize} color={iconColor} />,
    },
    {
      key: "phone",
      weight: 12,
      filled: !!profile.phone_number && profile.phone_number.length > 0,
      label: "Phone number",
      icon: <Phone size={iconSize} color={iconColor} />,
    },
    {
      key: "activities",
      weight: 15,
      filled:
        !!profile.preferred_activities &&
        profile.preferred_activities.length > 0,
      label: "Preferred activities",
      icon: <Activity size={iconSize} color={iconColor} />,
    },
    {
      key: "skills",
      weight: 10,
      filled:
        !!profile.skill_levels &&
        profile.skill_levels.length > 0 &&
        profile.skill_levels.length >=
          (profile.preferred_activities?.length || 0),
      label: "Skill levels",
      icon: <Award size={iconSize} color={iconColor} />,
    },
    {
      key: "location",
      weight: 10,
      filled: !!profile.city || !!profile.state,
      label: "Location",
      icon: <MapPin size={iconSize} color={iconColor} />,
    },
  ];

  const percentage = items.reduce(
    (acc, item) => acc + (item.filled ? item.weight : 0),
    0,
  );

  const missingItems = items.filter((item) => !item.filled);

  return { percentage, items, missingItems };
}

function AnimatedProgressBar({
  percentage,
  colorClass,
}: {
  percentage: number;
  colorClass: string;
}) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: percentage,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [percentage, widthAnim]);

  const animatedWidth = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  const getBackgroundColor = () => {
    if (colorClass === "bg-success") return "#22c55e";
    if (colorClass === "bg-warning") return "#f59e0b";
    return "#3b82f6";
  };

  return (
    <View className="h-2.5 overflow-hidden rounded-full bg-muted">
      <Animated.View
        style={{
          width: animatedWidth,
          height: "100%",
          backgroundColor: getBackgroundColor(),
          borderRadius: 9999,
        }}
      />
    </View>
  );
}

function CompletionItemRow({
  item,
  onPress,
}: {
  item: CompletionItem;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 py-2">
      <View className="h-5 w-5 items-center justify-center">
        {item.filled ? (
          <CheckCircle size={18} color="#22c55e" />
        ) : (
          <Circle size={18} color="#d1d5db" />
        )}
      </View>
      <View className="flex-1 flex-row items-center gap-2">
        {item.icon}
        <Text
          className={cn(
            "text-sm",
            item.filled ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {item.label}
        </Text>
      </View>
      {!item.filled && <ChevronRight size={16} color="#9ca3af" />}
    </Pressable>
  );
}

function ProfileCompletion({
  profile,
  className,
  variant = "compact",
}: ProfileCompletionProps) {
  const router = useRouter();
  const { percentage, items, missingItems } = calculateCompletion(profile);

  const getProgressColor = () => {
    if (percentage >= 80) return "bg-success";
    if (percentage >= 50) return "bg-warning";
    return "bg-primary";
  };

  // Show celebration when profile is 100% complete
  if (percentage === 100) {
    return (
      <Card className={cn("border-success/30 bg-success/10 p-4", className)}>
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-success">
            <CheckCircle size={24} color="#ffffff" />
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-success">
              Profile Complete!
            </Text>
            <Text className="text-sm text-success/80">
              You&apos;re all set to find players
            </Text>
          </View>
        </View>
      </Card>
    );
  }

  // Detailed variant shows all items
  if (variant === "detailed") {
    return (
      <Card className={cn("p-4", className)}>
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="font-semibold">Complete your profile</Text>
          <Text className="text-sm font-medium text-primary">
            {percentage}%
          </Text>
        </View>

        <AnimatedProgressBar
          percentage={percentage}
          colorClass={getProgressColor()}
        />

        <View className="mt-4">
          {items.map((item) => (
            <CompletionItemRow
              key={item.key}
              item={item}
              onPress={() => router.push("/profile/edit")}
            />
          ))}
        </View>
      </Card>
    );
  }

  // Compact variant (default)
  return (
    <Pressable onPress={() => router.push("/profile/edit")}>
      <Card className={cn("p-4", className)}>
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="font-medium">Complete your profile</Text>
          <Text className="text-sm font-medium text-primary">
            {percentage}%
          </Text>
        </View>

        <AnimatedProgressBar
          percentage={percentage}
          colorClass={getProgressColor()}
        />

        {/* Missing items with icons */}
        {missingItems.length > 0 && (
          <View className="mt-3 flex-row flex-wrap gap-2">
            {missingItems.slice(0, 3).map((item) => (
              <View
                key={item.key}
                className="flex-row items-center gap-1.5 rounded-full bg-muted px-2.5 py-1"
              >
                {item.icon}
                <Text className="text-xs text-muted-foreground">
                  {item.label}
                </Text>
              </View>
            ))}
            {missingItems.length > 3 && (
              <View className="rounded-full bg-muted px-2.5 py-1">
                <Text className="text-xs text-muted-foreground">
                  +{missingItems.length - 3} more
                </Text>
              </View>
            )}
          </View>
        )}
      </Card>
    </Pressable>
  );
}

export { ProfileCompletion };
export type { ProfileCompletionProps };
