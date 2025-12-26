import * as React from "react";
import { View } from "react-native";
import { Text } from "./text";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  className?: string;
}

function StatCard({ label, value, icon, className }: StatCardProps) {
  return (
    <View
      className={cn(
        "flex-1 items-center justify-center rounded-xl bg-secondary/50 px-4 py-3",
        className,
      )}
    >
      {icon && <View className="mb-1">{icon}</View>}
      <Text className="text-lg font-bold text-foreground" numberOfLines={1}>
        {value}
      </Text>
      <Text className="text-xs text-muted-foreground">{label}</Text>
    </View>
  );
}

export { StatCard };
export type { StatCardProps };
