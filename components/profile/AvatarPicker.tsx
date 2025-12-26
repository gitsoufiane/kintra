import { View, Pressable, ActivityIndicator, Alert } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, Trash2 } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { AVATAR_MAX_SIZE, AVATAR_ALLOWED_TYPES } from "@/lib/constants";

interface AvatarPickerProps {
  currentImageUrl?: string | null;
  name: string;
  onImageSelected: (asset: ImagePicker.ImagePickerAsset) => void;
  onRemove: () => void;
  isUploading?: boolean;
}

function getInitials(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function AvatarPicker({
  currentImageUrl,
  name,
  onImageSelected,
  onRemove,
  isUploading = false,
}: AvatarPickerProps) {
  const initials = getInitials(name);

  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library to upload an avatar.",
      );
      return;
    }

    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];

      // Validate file size
      if (asset.fileSize && asset.fileSize > AVATAR_MAX_SIZE) {
        Alert.alert("File Too Large", "Please select an image under 5MB.");
        return;
      }

      // Validate file type
      if (asset.mimeType && !AVATAR_ALLOWED_TYPES.includes(asset.mimeType)) {
        Alert.alert(
          "Invalid File Type",
          "Please select a JPEG, PNG, or WebP image.",
        );
        return;
      }

      onImageSelected(asset);
    }
  };

  const handleRemove = () => {
    Alert.alert("Remove Photo", "Are you sure you want to remove your photo?", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: onRemove },
    ]);
  };

  return (
    <View className="items-center gap-4">
      <Pressable
        onPress={pickImage}
        disabled={isUploading}
        className="relative"
      >
        <View className="size-28 items-center justify-center overflow-hidden rounded-full bg-primary">
          {isUploading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : currentImageUrl ? (
            <Image
              source={{ uri: currentImageUrl }}
              style={{ width: 112, height: 112 }}
              contentFit="cover"
            />
          ) : (
            <Text className="text-3xl font-semibold text-primary-foreground">
              {initials}
            </Text>
          )}
        </View>

        {!isUploading && (
          <View className="absolute bottom-0 right-0 size-8 items-center justify-center rounded-full bg-secondary">
            <Camera size={16} color="#000" />
          </View>
        )}
      </Pressable>

      <View className="flex-row gap-2">
        <Button
          variant="outline"
          size="sm"
          onPress={pickImage}
          disabled={isUploading}
        >
          <ButtonText variant="outline">Change Photo</ButtonText>
        </Button>

        {currentImageUrl && (
          <Button
            variant="outline"
            size="icon"
            onPress={handleRemove}
            disabled={isUploading}
            className="border-destructive"
          >
            <Trash2 size={16} color="#ef4444" />
          </Button>
        )}
      </View>
    </View>
  );
}
