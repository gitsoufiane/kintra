import React from "react";
import { View, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ChevronLeft, MapPin, MessageSquare, Flag } from "lucide-react-native";
import { Image } from "expo-image";
import { Text } from "@/components/ui/text";
import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { Button, ButtonText } from "@/components/ui/button";
import { useUserProfile } from "@/hooks/queries/usePeople";
import {
  useConnectionStatus,
  useCreateDirectConversation,
} from "@/hooks/queries";
import { ActivityBadgeList } from "@/components/profile";
import { ReportModal } from "@/components/moderation";
import { formatDistanceToNow } from "date-fns";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function UserProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    data: profile,
    isLoading,
    isError,
  } = useUserProfile({
    userId: id || "",
    enabled: !!id,
  });

  const { data: connectionStatus } = useConnectionStatus({
    userId: id || "",
    enabled: !!id,
  });

  const createConversation = useCreateDirectConversation();

  const isConnected = connectionStatus?.status === "accepted";

  // Report modal state
  const [showReportModal, setShowReportModal] = React.useState(false);

  const handleMessage = async () => {
    if (!id) return;
    try {
      const conversation = await createConversation.mutateAsync(id);
      router.push(`/messages/${conversation.id}`);
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  if (isLoading) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "Profile",
            headerLeft: () => (
              <Pressable onPress={() => router.back()} className="p-2">
                <ChevronLeft size={24} className="text-foreground" />
              </Pressable>
            ),
          }}
        />
        <SafeAreaView className="flex-1 items-center justify-center bg-background">
          <ActivityIndicator size="large" />
        </SafeAreaView>
      </>
    );
  }

  if (isError || !profile) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "Profile",
            headerLeft: () => (
              <Pressable onPress={() => router.back()} className="p-2">
                <ChevronLeft size={24} className="text-foreground" />
              </Pressable>
            ),
          }}
        />
        <SafeAreaView className="flex-1 items-center justify-center bg-background">
          <Text variant="muted">Profile not found</Text>
        </SafeAreaView>
      </>
    );
  }

  const preferredActivities = profile.preferred_activities || [];
  const skillLevels = profile.skill_levels || [];
  const initials = getInitials(profile.display_name);
  const memberSince = formatDistanceToNow(new Date(profile.created_at), {
    addSuffix: true,
  });

  return (
    <>
      <Stack.Screen
        options={{
          title: profile.display_name,
          headerLeft: () => (
            <Pressable onPress={() => router.back()} className="p-2">
              <ChevronLeft size={24} className="text-foreground" />
            </Pressable>
          ),
        }}
      />
      <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="pb-8"
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Header */}
          <View className="items-center gap-4 px-4 pb-6 pt-8">
            {/* Avatar with ring effect */}
            <View className="relative">
              <View className="h-[124px] w-[124px] items-center justify-center rounded-full bg-primary/10 p-0.5">
                {profile.avatar_url ? (
                  <Image
                    source={{ uri: profile.avatar_url }}
                    style={{ width: 120, height: 120, borderRadius: 60 }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-secondary">
                    <Text className="text-4xl font-bold text-muted-foreground">
                      {initials}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Name and bio */}
            <View className="items-center gap-2">
              <Text variant="h3">{profile.display_name}</Text>
              {profile.bio && (
                <Text variant="muted" className="max-w-xs text-center">
                  {profile.bio}
                </Text>
              )}
            </View>

            {/* Message button - only for connected users */}
            {isConnected && (
              <Button
                onPress={handleMessage}
                disabled={createConversation.isPending}
                className="mt-2 min-w-[140px]"
              >
                <MessageSquare
                  size={18}
                  className="mr-2 text-primary-foreground"
                />
                <ButtonText>
                  {createConversation.isPending ? "Opening..." : "Message"}
                </ButtonText>
              </Button>
            )}

            {/* Report Button */}
            <Button
              variant="ghost"
              onPress={() => setShowReportModal(true)}
              className="mt-2"
            >
              <Flag size={16} className="mr-2 text-muted-foreground" />
              <ButtonText variant="ghost" className="text-muted-foreground">
                Report this user
              </ButtonText>
            </Button>
          </View>

          {/* Member Since */}
          <View className="items-center pb-4">
            <Text variant="muted" className="text-sm">
              Member {memberSince}
            </Text>
          </View>

          {/* Activities Section */}
          {preferredActivities.length > 0 && (
            <Section title="Activities" className="mt-4 px-4">
              <ActivityBadgeList
                activities={preferredActivities}
                skillLevels={skillLevels}
              />
            </Section>
          )}

          {/* Location Section */}
          {(profile.city || profile.state) && (
            <Section title="Location" className="mt-6 px-4">
              <Card className="overflow-hidden">
                <View className="flex-row items-center gap-3 p-4">
                  <MapPin size={20} className="text-muted-foreground" />
                  <Text className="flex-1 font-medium">
                    {[profile.city, profile.state].filter(Boolean).join(", ")}
                  </Text>
                </View>
              </Card>
            </Section>
          )}

          {/* Empty state when no activities or location */}
          {preferredActivities.length === 0 &&
            !profile.city &&
            !profile.state && (
              <View className="items-center px-4 py-8">
                <Text variant="muted" className="text-center">
                  This user hasn&apos;t added any activities yet.
                </Text>
              </View>
            )}
        </ScrollView>

        {/* Report Modal */}
        <ReportModal
          visible={showReportModal}
          onClose={() => setShowReportModal(false)}
          reportType="profile"
          targetId={id!}
          targetName={profile.display_name}
        />
      </SafeAreaView>
    </>
  );
}
