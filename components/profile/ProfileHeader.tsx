import * as React from "react";
import { View, Pressable } from "react-native";
import { Image } from "expo-image";
import { Pencil } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";

interface ProfileHeaderProps {
  profile: Profile;
  className?: string;
  onEdit?: () => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function ProfileHeader({ profile, className, onEdit }: ProfileHeaderProps) {
  const initials = getInitials(profile.display_name);

  return (
    <View className={cn("items-center gap-4", className)}>
      {/* Avatar with ring effect */}
      <View className="relative">
        <View className="h-[124px] w-[124px] items-center justify-center rounded-full bg-primary/10 p-0.5">
          {profile.avatar_url ? (
            <Image
              source={{ uri: profile.avatar_url }}
              style={{ width: 120, height: 120, borderRadius: 60 }}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          ) : (
            <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-secondary">
              <Text className="text-4xl font-bold text-muted-foreground">
                {initials}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Name and bio */}
      <View className="items-center gap-2">
        <View className="flex-row items-center gap-2">
          <Text variant="h3">{profile.display_name}</Text>
          {onEdit && (
            <Pressable onPress={onEdit} hitSlop={8}>
              <Pencil size={18} className="text-muted-foreground" />
            </Pressable>
          )}
        </View>
        {profile.bio && (
          <Text
            variant="muted"
            className="max-w-xs text-center"
            numberOfLines={2}
          >
            {profile.bio}
          </Text>
        )}
      </View>
    </View>
  );
}

export { ProfileHeader };
export type { ProfileHeaderProps };
