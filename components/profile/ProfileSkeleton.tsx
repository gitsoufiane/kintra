import { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "@/components/ui/card";

function SkeletonBox({
  width,
  height = 16,
  className = "",
  borderRadius = 4,
}: {
  width: number | `${number}%`;
  height?: number;
  className?: string;
  borderRadius?: number;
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
        width: width,
        height,
        backgroundColor: "#e5e7eb",
        borderRadius,
      }}
      className={className}
    />
  );
}

function ProfileHeaderSkeleton() {
  return (
    <View className="items-center px-4 pb-6 pt-8">
      {/* Avatar */}
      <SkeletonBox width={120} height={120} borderRadius={60} />
      {/* Name */}
      <View className="mt-4">
        <SkeletonBox width={160} height={24} />
      </View>
      {/* Bio */}
      <View className="mt-2">
        <SkeletonBox width={220} height={16} />
      </View>
    </View>
  );
}

function ProfileStatsSkeleton() {
  return (
    <View className="flex-row gap-3 px-4">
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          className="flex-1 items-center rounded-xl bg-secondary/50 p-4"
        >
          <SkeletonBox width={40} height={28} />
          <View className="mt-2">
            <SkeletonBox width={60} height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

function ProfileCompletionSkeleton() {
  return (
    <Card className="mx-4 mt-6 p-4">
      <View className="mb-2 flex-row items-center justify-between">
        <SkeletonBox width={140} height={16} />
        <SkeletonBox width={30} height={14} />
      </View>
      <SkeletonBox width="100%" height={8} borderRadius={4} />
      <View className="mt-3">
        <SkeletonBox width={180} height={12} />
      </View>
    </Card>
  );
}

function ActivitiesSkeleton() {
  return (
    <View className="mt-8 px-4">
      {/* Section title */}
      <SkeletonBox width={80} height={18} className="mb-3" />
      {/* Activity badges */}
      <View className="flex-row gap-2">
        {[1, 2, 3].map((i) => (
          <View key={i} className="items-center">
            <SkeletonBox width={80} height={32} borderRadius={16} />
            <View className="mt-1">
              <SkeletonBox width={60} height={10} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function SectionSkeleton({ title = true }: { title?: boolean }) {
  return (
    <View className="mt-6 px-4">
      {title && <SkeletonBox width={70} height={18} className="mb-3" />}
      <Card className="overflow-hidden p-4">
        <View className="flex-row items-center justify-between">
          <SkeletonBox width={60} height={14} />
          <SkeletonBox width={100} height={14} />
        </View>
      </Card>
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 pb-8">
        <ProfileHeaderSkeleton />
        <ProfileStatsSkeleton />
        <ProfileCompletionSkeleton />
        <ActivitiesSkeleton />
        {/* Location */}
        <SectionSkeleton />
        {/* Contact */}
        <SectionSkeleton />
        {/* Actions */}
        <View className="mt-8 gap-3 px-4">
          <SkeletonBox width="100%" height={44} borderRadius={8} />
        </View>
      </View>
    </SafeAreaView>
  );
}
