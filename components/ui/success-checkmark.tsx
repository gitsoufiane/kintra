import { useEffect } from "react";
import { View, Modal } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { Text } from "@/components/ui/text";

interface SuccessCheckmarkProps {
  visible: boolean;
  message?: string;
  onAnimationComplete?: () => void;
  delay?: number;
}

export function SuccessCheckmark({
  visible,
  message = "Saved!",
  onAnimationComplete,
  delay = 800,
}: SuccessCheckmarkProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, { damping: 12, stiffness: 200 });
      opacity.value = withSpring(1);

      if (onAnimationComplete) {
        const timeout = setTimeout(() => {
          runOnJS(onAnimationComplete)();
        }, delay);
        return () => clearTimeout(timeout);
      }
    } else {
      scale.value = 0;
      opacity.value = 0;
    }
  }, [visible, delay, onAnimationComplete, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <Animated.View
          style={animatedStyle}
          className="items-center rounded-2xl bg-card px-8 py-6"
        >
          <View className="h-16 w-16 items-center justify-center rounded-full bg-success">
            <Check size={32} color="#ffffff" strokeWidth={3} />
          </View>
          {message && (
            <Text className="mt-3 font-semibold text-foreground">
              {message}
            </Text>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}
