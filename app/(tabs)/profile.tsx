import { View, Pressable, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronRight, Edit3, LogOut } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Separator } from "@/components/ui/separator";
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
} from "@/components/profile";
import { CONTACT_PREFERENCES } from "@/lib/constants";

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuthStore();
  const { data: profile, isLoading } = useCurrentProfileWithSkills();
  const { data: gamesPlayedCount = 0 } = useGamesPlayedCount();

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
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
  const contactPreference =
    CONTACT_PREFERENCES.find((p) => p.value === profile.contact_preference)
      ?.label || "In-app only";

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-8"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <ProfileHeader profile={profile} className="px-4 pb-6 pt-8" />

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

        {/* Contact Section */}
        <Section title="Contact" className="mt-6 px-4">
          <Card className="overflow-hidden">
            {profile.phone_number && (
              <>
                <View className="flex-row items-center justify-between p-4">
                  <Text className="text-muted-foreground">Phone</Text>
                  <Text className="font-medium">{profile.phone_number}</Text>
                </View>
                <Separator />
              </>
            )}
            <View className="flex-row items-center justify-between p-4">
              <Text className="text-muted-foreground">Preference</Text>
              <Text className="font-medium">{contactPreference}</Text>
            </View>
          </Card>
        </Section>

        {/* Menu Items */}
        <View className="mt-8 px-4">
          <Card className="overflow-hidden">
            <Pressable
              onPress={() => router.push("/profile/edit")}
              className="flex-row items-center gap-3 p-4 active:bg-accent"
            >
              <Edit3 size={20} className="text-foreground" />
              <Text className="flex-1">Edit Profile</Text>
              <ChevronRight size={20} className="text-muted-foreground" />
            </Pressable>
          </Card>
        </View>

        {/* Sign Out Button */}
        <View className="mt-8 px-4">
          <Button
            variant="outline"
            className="border-destructive"
            onPress={signOut}
          >
            <LogOut size={18} className="mr-2 text-destructive" />
            <ButtonText className="text-destructive">Sign Out</ButtonText>
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
