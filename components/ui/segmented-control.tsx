import * as React from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { cn } from "../../lib/utils";
import { Text } from "./text";

type Segment = {
  label: string;
  value: string;
  disabled?: boolean;
};

type SegmentedControlProps = {
  segments: Segment[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

const SegmentedControl = ({
  segments,
  value,
  onChange,
  className,
}: SegmentedControlProps) => {
  const activeIndex = segments.findIndex((s) => s.value === value);
  const translateX = useSharedValue(activeIndex * (100 / segments.length));

  React.useEffect(() => {
    translateX.value = withTiming(activeIndex * (100 / segments.length), {
      duration: 200,
    });
  }, [activeIndex, segments.length, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    left: `${translateX.value}%`,
    width: `${100 / segments.length}%`,
  }));

  return (
    <View
      className={cn(
        "flex-row rounded-lg bg-muted p-1",
        className
      )}
    >
      <Animated.View
        style={indicatorStyle}
        className="absolute top-1 bottom-1 rounded-md bg-background shadow-sm"
      />
      {segments.map((segment) => {
        const isActive = segment.value === value;
        const isDisabled = segment.disabled;

        return (
          <Pressable
            key={segment.value}
            onPress={() => {
              if (!isDisabled) {
                onChange(segment.value);
              }
            }}
            className={cn(
              "flex-1 items-center justify-center py-2",
              isDisabled && "opacity-40"
            )}
            disabled={isDisabled}
          >
            <Text
              className={cn(
                "text-sm font-medium",
                isActive ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export { SegmentedControl };
export type { SegmentedControlProps, Segment };
