import * as React from "react";
import { View } from "react-native";
import { StatCard } from "@/components/ui/stat-card";
import { cn } from "@/lib/utils";
import { formatMonthYear } from "@/lib/date";

interface ProfileStatsProps {
  gamesPlayed: number;
  activitiesCount: number;
  memberSince: string;
  className?: string;
}

function ProfileStats({
  gamesPlayed,
  activitiesCount,
  memberSince,
  className,
}: ProfileStatsProps) {
  return (
    <View className={cn("flex-row gap-3", className)}>
      <StatCard label="Games" value={gamesPlayed} />
      <StatCard label="Activities" value={activitiesCount} />
      <StatCard label="Member" value={formatMonthYear(memberSince)} />
    </View>
  );
}

export { ProfileStats };
export type { ProfileStatsProps };
