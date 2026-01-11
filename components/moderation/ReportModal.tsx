import * as React from "react";
import {
  View,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { Flag, X } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCreateReport } from "@/hooks/queries";
import { REPORT_REASONS, REPORT_DESCRIPTION_MAX_LENGTH } from "@/lib/constants";
import { ReportReason, ReportType } from "@/types";

interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  reportType: ReportType;
  targetId: string;
  targetName?: string;
}

function ReportModal({
  visible,
  onClose,
  reportType,
  targetId,
  targetName,
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] =
    React.useState<ReportReason | null>(null);
  const [description, setDescription] = React.useState("");

  const { mutate: createReport, isPending } = useCreateReport();

  const getTitle = () => {
    switch (reportType) {
      case "game":
        return "Report Game";
      case "profile":
        return "Report User";
      case "message":
        return "Report Message";
      default:
        return "Report";
    }
  };

  const handleClose = () => {
    setSelectedReason(null);
    setDescription("");
    onClose();
  };

  const handleSubmit = () => {
    if (!selectedReason) return;

    createReport(
      {
        report_type: reportType,
        target_id: targetId,
        reason: selectedReason,
        description: description.trim() || undefined,
      },
      {
        onSuccess: () => {
          Alert.alert(
            "Report Submitted",
            "Thank you for helping keep KINTRA safe. We'll review your report shortly.",
            [{ text: "OK", onPress: handleClose }],
          );
        },
        onError: (error) => {
          Alert.alert("Error", "Failed to submit report. Please try again.", [
            { text: "OK" },
          ]);
          console.error("Report error:", error);
        },
      },
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-background"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between border-b border-border px-4 py-3">
          <View className="flex-row items-center gap-2">
            <Flag size={20} className="text-destructive" />
            <Text className="text-lg font-semibold">{getTitle()}</Text>
          </View>
          <Pressable onPress={handleClose} className="p-2">
            <X size={24} className="text-muted-foreground" />
          </Pressable>
        </View>

        <ScrollView className="flex-1 px-4 py-4">
          {/* Target info */}
          {targetName && (
            <View className="mb-4 rounded-lg bg-muted/50 p-3">
              <Text className="text-sm text-muted-foreground">
                Reporting:{" "}
                <Text className="font-medium text-foreground">
                  {targetName}
                </Text>
              </Text>
            </View>
          )}

          {/* Reason selection */}
          <View className="mb-6">
            <Label className="mb-3 text-base font-medium">
              Why are you reporting this?
            </Label>
            <RadioGroup
              value={selectedReason || ""}
              onValueChange={(value) =>
                setSelectedReason(value as ReportReason)
              }
            >
              {REPORT_REASONS.map((reason) => (
                <Pressable
                  key={reason.value}
                  onPress={() => setSelectedReason(reason.value)}
                  className="flex-row items-center gap-3 py-2"
                >
                  <RadioGroupItem
                    value={reason.value}
                    aria-labelledby={`reason-${reason.value}`}
                  />
                  <Label
                    nativeID={`reason-${reason.value}`}
                    className="flex-1 text-base"
                    onPress={() => setSelectedReason(reason.value)}
                  >
                    {reason.label}
                  </Label>
                </Pressable>
              ))}
            </RadioGroup>
          </View>

          {/* Additional details */}
          <View className="mb-6">
            <Label
              nativeID="report-description"
              className="mb-2 text-base font-medium"
            >
              Additional details (optional)
            </Label>
            <Textarea
              aria-labelledby="report-description"
              placeholder="Provide any additional context that might help us review your report..."
              value={description}
              onChangeText={setDescription}
              maxLength={REPORT_DESCRIPTION_MAX_LENGTH}
              numberOfLines={4}
              editable={!isPending}
            />
            <Text className="mt-1 text-right text-xs text-muted-foreground">
              {description.length}/{REPORT_DESCRIPTION_MAX_LENGTH}
            </Text>
          </View>

          {/* Info box */}
          <View className="mb-6 rounded-lg bg-muted/50 p-4">
            <Text className="text-sm text-muted-foreground">
              Reports are reviewed by our team. We take all reports seriously
              and will take appropriate action if a violation is found. You
              won&apos;t receive updates on the status of your report.
            </Text>
          </View>
        </ScrollView>

        {/* Actions */}
        <View className="border-t border-border px-4 py-4">
          <View className="flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onPress={handleClose}
              disabled={isPending}
            >
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onPress={handleSubmit}
              disabled={!selectedReason || isPending}
            >
              <ButtonText>
                {isPending ? "Submitting..." : "Submit Report"}
              </ButtonText>
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export { ReportModal };
export type { ReportModalProps };
