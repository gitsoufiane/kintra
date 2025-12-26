import { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import { Card, CardContent } from "@/components/ui/card";

function SkeletonBox({
  width,
  height = 16,
  className = "",
}: {
  width: number | string;
  height?: number;
  className?: string;
}) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        opacity,
        width: typeof width === "number" ? width : undefined,
        height,
        backgroundColor: "#e5e7eb",
        borderRadius: 4,
      }}
      className={className}
    />
  );
}

export function GameCardSkeleton() {
  return (
    <Card className="mb-3">
      <CardContent className="p-4">
        {/* Header row */}
        <View className="flex-row items-center gap-2">
          <SkeletonBox width={28} height={28} />
          <SkeletonBox width="70%" height={20} />
        </View>

        {/* Date */}
        <View className="mt-3 flex-row items-center gap-2">
          <SkeletonBox width={14} height={14} />
          <SkeletonBox width={140} height={14} />
        </View>

        {/* Location */}
        <View className="mt-2 flex-row items-center gap-2">
          <SkeletonBox width={14} height={14} />
          <SkeletonBox width={180} height={14} />
          <View className="flex-1" />
          <SkeletonBox width={50} height={14} />
        </View>

        {/* Players */}
        <View className="mt-3 flex-row items-center gap-2">
          <SkeletonBox width={14} height={14} />
          <SkeletonBox width={80} height={14} />
        </View>
      </CardContent>
    </Card>
  );
}

export function GameCardSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <GameCardSkeleton key={index} />
      ))}
    </View>
  );
}
