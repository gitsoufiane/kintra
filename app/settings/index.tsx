import { useState } from "react";
import { View, ScrollView, Linking, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import {
  Bell,
  Info,
  FileText,
  Shield,
  Trash2,
  Eye,
  HelpCircle,
  Mail,
} from "lucide-react-native";
import Constants from "expo-constants";

import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SettingsRow, DeleteAccountModal } from "@/components/settings";
import { useDeleteAccount } from "@/hooks/queries/useAccount";
import {
  useCurrentProfile,
  useUpdateProfile,
} from "@/hooks/queries/useProfile";
import { useAuthStore } from "@/stores/authStore";
import { VISIBILITY_OPTIONS, SUPPORT_EMAIL } from "@/lib/constants";
import { ProfileVisibility } from "@/types";

export default function SettingsScreen() {
  const router = useRouter();
  const { signOut } = useAuthStore();
  const deleteAccount = useDeleteAccount();
  const { data: profile } = useCurrentProfile();
  const updateProfile = useUpdateProfile();

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const appVersion = Constants.expoConfig?.version || "1.0.0";

  const currentVisibility = profile?.visibility ?? "public";
  const selectedVisibilityOption = VISIBILITY_OPTIONS.find(
    (opt) => opt.value === currentVisibility,
  );

  const handleVisibilityChange = (value: ProfileVisibility) => {
    updateProfile.mutate({ visibility: value });
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount.mutateAsync();
      setShowDeleteModal(false);
      signOut();
    } catch (error) {
      console.error("Failed to delete account:", error);
    }
  };

  const openNotificationSettings = () => {
    if (Platform.OS === "ios") {
      Linking.openURL("app-settings:");
    }
  };

  const handleContactSupport = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=KINTRA Support Request`);
  };

  const handleReportProblem = () => {
    Linking.openURL(
      `mailto:${SUPPORT_EMAIL}?subject=KINTRA Problem Report&body=Please describe the problem you encountered:%0A%0A`,
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <Stack.Screen options={{ title: "Settings" }} />

      <ScrollView className="flex-1" contentContainerClassName="pb-8">
        {/* Notifications Section */}
        <Section title="Notifications" className="mt-4 px-4">
          <Card className="overflow-hidden">
            <SettingsRow
              icon={<Bell size={20} className="text-foreground" />}
              label="Notification Settings"
              onPress={openNotificationSettings}
            />
          </Card>
          <Text className="mt-2 text-sm text-muted-foreground">
            Manage notifications in your device settings
          </Text>
        </Section>

        {/* Privacy Section */}
        <Section title="Privacy" className="mt-6 px-4">
          <Card className="overflow-hidden">
            <View className="flex-row items-center justify-between bg-card p-4">
              <View className="flex-row items-center gap-3">
                <Eye size={20} className="text-foreground" />
                <Text className="text-base">Profile Visibility</Text>
              </View>
              <Select
                value={
                  selectedVisibilityOption
                    ? {
                        value: selectedVisibilityOption.value,
                        label: selectedVisibilityOption.label,
                      }
                    : undefined
                }
                onValueChange={(option) => {
                  if (option) {
                    handleVisibilityChange(option.value as ProfileVisibility);
                  }
                }}
                disabled={updateProfile.isPending}
              >
                <SelectTrigger className="h-9 w-40">
                  <SelectValue placeholder="Select visibility" />
                </SelectTrigger>
                <SelectContent>
                  {VISIBILITY_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      label={option.label}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>
          </Card>
          <Text className="mt-2 text-sm text-muted-foreground">
            {selectedVisibilityOption?.description}
          </Text>
        </Section>

        {/* Support Section */}
        <Section title="Support" className="mt-6 px-4">
          <Card className="overflow-hidden">
            <SettingsRow
              icon={<Mail size={20} className="text-foreground" />}
              label="Contact Support"
              onPress={handleContactSupport}
            />
            <View className="h-px bg-border" />
            <SettingsRow
              icon={<HelpCircle size={20} className="text-foreground" />}
              label="Report a Problem"
              onPress={handleReportProblem}
            />
          </Card>
        </Section>

        {/* About Section */}
        <Section title="About" className="mt-6 px-4">
          <Card className="overflow-hidden">
            <SettingsRow
              icon={<Info size={20} className="text-foreground" />}
              label="Version"
              value={appVersion}
              showChevron={false}
            />
            <View className="h-px bg-border" />
            <SettingsRow
              icon={<FileText size={20} className="text-foreground" />}
              label="Terms of Service"
              onPress={() => router.push("/settings/terms")}
            />
            <View className="h-px bg-border" />
            <SettingsRow
              icon={<Shield size={20} className="text-foreground" />}
              label="Privacy Policy"
              onPress={() => router.push("/settings/privacy")}
            />
          </Card>
        </Section>

        {/* Account Section */}
        <Section title="Account" className="mt-6 px-4">
          <Card className="overflow-hidden">
            <SettingsRow
              icon={<Trash2 size={20} color="#dc2626" />}
              label="Delete Account"
              onPress={() => setShowDeleteModal(true)}
              destructive
            />
          </Card>
        </Section>
      </ScrollView>

      <DeleteAccountModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        isDeleting={deleteAccount.isPending}
      />
    </SafeAreaView>
  );
}
