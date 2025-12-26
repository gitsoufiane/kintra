import * as React from "react";
import { View, Pressable } from "react-native";
import { Text } from "./text";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react-native";

interface SectionProps {
  title: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onPress: () => void;
  };
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

function Section({
  title,
  icon,
  action,
  children,
  className,
  contentClassName,
}: SectionProps) {
  return (
    <View className={cn("gap-3", className)}>
      <View className="flex-row items-center justify-between px-1">
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {title}
          </Text>
        </View>
        {action && (
          <Pressable
            onPress={action.onPress}
            className="flex-row items-center gap-1 active:opacity-70"
          >
            <Text className="text-sm font-medium text-primary">
              {action.label}
            </Text>
            <ChevronRight size={16} className="text-primary" />
          </Pressable>
        )}
      </View>
      <View className={cn(contentClassName)}>{children}</View>
    </View>
  );
}

export { Section };
export type { SectionProps };
