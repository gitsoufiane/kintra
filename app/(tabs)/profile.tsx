import { View, ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LogOut, MapPin } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/stores/authStore";
import {
  useCurrentProfileWithSkills,
  useGamesPlayedCount,
} from "@/hooks/queries/useProfile";
import {
  ProfileHeader,
  ProfileStats,
  ProfileCompletion,
  ActivityBadgeList,
  ProfileSkeleton,
} from "@/components/profile";

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuthStore();
  const {
    data: profile,
    isLoading,
    isRefetching,
    refetch,
  } = useCurrentProfileWithSkills();
  const { data: gamesPlayedCount = 0 } = useGamesPlayedCount();

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <Text variant="muted">Profile not found</Text>
      </SafeAreaView>
    );
  }

  const preferredActivities = profile.preferred_activities || [];
  const skillLevels = profile.skill_levels || [];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-8"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        {/* Profile Header */}
        <ProfileHeader
          profile={profile}
          className="px-4 pb-6 pt-8"
          onEdit={() => router.push("/profile/edit")}
        />

        {/* Stats Row */}
        <ProfileStats
          gamesPlayed={gamesPlayedCount}
          activitiesCount={preferredActivities.length}
          memberSince={profile.created_at}
          className="px-4"
        />

        {/* Profile Completion */}
        <ProfileCompletion profile={profile} className="mx-4 mt-6" />

        {/* Activities Section */}
        {preferredActivities.length > 0 && (
          <Section title="Activities" className="mt-8 px-4">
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

        {/* Contact Section */}
        {profile.phone_number && (
          <Section title="Contact" className="mt-6 px-4">
            <Card className="overflow-hidden">
              <View className="flex-row items-center justify-between p-4">
                <Text className="text-muted-foreground">Phone</Text>
                <Text className="font-medium">{profile.phone_number}</Text>
              </View>
            </Card>
          </Section>
        )}

        {/* Sign Out */}
        <View className="mt-8 px-4">
          <Button
            variant="outline"
            className="border-destructive"
            onPress={signOut}
          >
            <LogOut size={18} color="#dc2626" className="mr-2" />
            <ButtonText className="text-destructive">Sign Out</ButtonText>
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
