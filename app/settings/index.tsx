import { useState } from "react";
import { View, ScrollView, Linking, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Bell, Info, FileText, Shield, Trash2 } from "lucide-react-native";
import Constants from "expo-constants";

import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { SettingsRow, DeleteAccountModal } from "@/components/settings";
import { useDeleteAccount } from "@/hooks/queries/useAccount";
import { useAuthStore } from "@/stores/authStore";

export default function SettingsScreen() {
  const router = useRouter();
  const { signOut } = useAuthStore();
  const deleteAccount = useDeleteAccount();

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const appVersion = Constants.expoConfig?.version || "1.0.0";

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
