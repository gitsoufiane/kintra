import { View, ActivityIndicator, Modal } from "react-native";
import { Text } from "@/components/ui/text";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({
  visible,
  message = "Saving...",
}: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <View className="items-center rounded-2xl bg-card px-8 py-6">
          <ActivityIndicator size="large" color="#3b82f6" />
          {message && (
            <Text className="mt-3 font-medium text-foreground">{message}</Text>
          )}
        </View>
      </View>
    </Modal>
  );
}
