import * as React from "react";
import {
  View,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { AlertTriangle, X } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

const CONFIRMATION_TEXT = "DELETE";

function DeleteAccountModal({
  visible,
  onClose,
  onConfirm,
  isDeleting = false,
}: DeleteAccountModalProps) {
  const [confirmText, setConfirmText] = React.useState("");

  const canDelete = confirmText === CONFIRMATION_TEXT;

  const handleClose = () => {
    setConfirmText("");
    onClose();
  };

  const handleConfirm = () => {
    if (canDelete) {
      onConfirm();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <Pressable
          className="flex-1 items-center justify-center bg-black/50"
          onPress={handleClose}
        >
          <Pressable
            className="mx-6 w-full max-w-sm rounded-2xl bg-background p-6"
            onPress={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <View className="mb-4 flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <AlertTriangle size={24} color="#dc2626" />
                <Text className="text-lg font-semibold text-destructive">
                  Delete Account
                </Text>
              </View>
              <Pressable onPress={handleClose} className="p-1">
                <X size={20} className="text-muted-foreground" />
              </Pressable>
            </View>

            {/* Warning */}
            <View className="mb-4 rounded-lg bg-destructive/10 p-3">
              <Text className="text-sm text-destructive">
                This action is permanent and cannot be undone. All your data,
                including your profile, games, and participation history will be
                deleted.
              </Text>
            </View>

            {/* Confirmation Input */}
            <View className="mb-6 gap-2">
              <Label nativeID="confirm-delete">
                Type <Text className="font-bold">{CONFIRMATION_TEXT}</Text> to
                confirm
              </Label>
              <Input
                aria-labelledby="confirm-delete"
                placeholder={CONFIRMATION_TEXT}
                value={confirmText}
                onChangeText={setConfirmText}
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!isDeleting}
              />
            </View>

            {/* Actions */}
            <View className="flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onPress={handleClose}
                disabled={isDeleting}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onPress={handleConfirm}
                disabled={!canDelete || isDeleting}
              >
                <ButtonText>
                  {isDeleting ? "Deleting..." : "Delete Account"}
                </ButtonText>
              </Button>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export { DeleteAccountModal };
export type { DeleteAccountModalProps };
