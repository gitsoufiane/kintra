import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SafeAreaView } from "react-native-safe-area-context";
import { ImagePickerAsset } from "expo-image-picker";
import {
  useCurrentProfileWithSkills,
  useUpdateProfile,
  useUploadAvatar,
  useDeleteAvatar,
  useUpsertSkillLevels,
  useDeleteSkillLevels,
} from "@/hooks/queries/useProfile";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/ui/section";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AvatarPicker } from "@/components/profile/AvatarPicker";
import { ActivityCheckboxGroup } from "@/components/profile/ActivityCheckbox";
import { SkillLevelGroup } from "@/components/profile/SkillLevelPicker";
import { CharacterCounter } from "@/components/profile/CharacterCounter";
import { CONTACT_PREFERENCES, BIO_MAX_LENGTH } from "@/lib/constants";
import { ActivityType, SkillLevel, ContactPreference } from "@/types";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react-native";

const editProfileSchema = z
  .object({
    display_name: z
      .string()
      .min(2, "Display name must be at least 2 characters")
      .max(50, "Display name must be at most 50 characters"),
    bio: z
      .string()
      .max(BIO_MAX_LENGTH, `Bio must be at most ${BIO_MAX_LENGTH} characters`)
      .optional()
      .nullable(),
    phone_number: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
      .optional()
      .nullable()
      .or(z.literal("")),
    contact_preference: z.enum(["in_app", "phone", "both"]),
  })
  .superRefine((data, ctx) => {
    // Phone number is required when contact preference is "phone" or "both"
    if (
      (data.contact_preference === "phone" ||
        data.contact_preference === "both") &&
      (!data.phone_number || data.phone_number.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Phone number is required for this contact preference",
        path: ["phone_number"],
      });
    }
  });

type EditProfileFormData = z.infer<typeof editProfileSchema>;

interface SkillLevelFormData {
  activity_type: ActivityType;
  skill_level: SkillLevel;
}

export default function EditProfileScreen() {
  const router = useRouter();
  const { data: profile, isLoading: isLoadingProfile } =
    useCurrentProfileWithSkills();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const deleteAvatar = useDeleteAvatar();
  const upsertSkillLevels = useUpsertSkillLevels();
  const deleteSkillLevels = useDeleteSkillLevels();

  // Local state for activities and skill levels (not in react-hook-form)
  const [preferredActivities, setPreferredActivities] = useState<
    ActivityType[]
  >([]);
  const [skillLevels, setSkillLevels] = useState<SkillLevelFormData[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      display_name: "",
      bio: "",
      phone_number: "",
      contact_preference: "in_app",
    },
  });

  const bioValue = watch("bio") || "";
  const displayName = watch("display_name") || "";
  const contactPreference = watch("contact_preference");
  const phoneRequired =
    contactPreference === "phone" || contactPreference === "both";

  useEffect(() => {
    if (profile) {
      reset({
        display_name: profile.display_name || "",
        bio: profile.bio || "",
        phone_number: profile.phone_number || "",
        contact_preference: profile.contact_preference || "in_app",
      });
      setPreferredActivities(profile.preferred_activities || []);
      setSkillLevels(
        (profile.skill_levels || []).map((s) => ({
          activity_type: s.activity_type,
          skill_level: s.skill_level,
        })),
      );
      setAvatarUrl(profile.avatar_url);
    }
  }, [profile, reset]);

  const handleActivityToggle = useCallback((activity: ActivityType) => {
    setPreferredActivities((prev) => {
      if (prev.includes(activity)) {
        // Remove activity and its skill level
        setSkillLevels((skills) =>
          skills.filter((s) => s.activity_type !== activity),
        );
        return prev.filter((a) => a !== activity);
      } else {
        // Add activity with default skill level
        setSkillLevels((skills) => [
          ...skills,
          { activity_type: activity, skill_level: "beginner" },
        ]);
        return [...prev, activity];
      }
    });
  }, []);

  const handleSkillChange = useCallback(
    (activity: ActivityType, level: SkillLevel) => {
      setSkillLevels((prev) => {
        const existing = prev.find((s) => s.activity_type === activity);
        if (existing) {
          return prev.map((s) =>
            s.activity_type === activity ? { ...s, skill_level: level } : s,
          );
        }
        return [...prev, { activity_type: activity, skill_level: level }];
      });
    },
    [],
  );

  const handleImageSelected = async (asset: ImagePickerAsset) => {
    try {
      const url = await uploadAvatar.mutateAsync(asset);
      setAvatarUrl(url);
    } catch {
      Alert.alert("Error", "Failed to upload avatar. Please try again.");
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await deleteAvatar.mutateAsync();
      setAvatarUrl(null);
    } catch {
      Alert.alert("Error", "Failed to remove avatar. Please try again.");
    }
  };

  const isSaving =
    updateProfile.isPending ||
    uploadAvatar.isPending ||
    deleteAvatar.isPending ||
    upsertSkillLevels.isPending ||
    deleteSkillLevels.isPending;

  const onSubmit = async (data: EditProfileFormData) => {
    try {
      // Update profile
      await updateProfile.mutateAsync({
        display_name: data.display_name,
        bio: data.bio || null,
        phone_number: data.phone_number || null,
        contact_preference: data.contact_preference as ContactPreference,
        preferred_activities: preferredActivities,
      });

      // Handle skill levels
      const originalSkillTypes =
        profile?.skill_levels?.map((s) => s.activity_type) || [];
      const newSkillTypes = skillLevels.map((s) => s.activity_type);

      // Delete removed skill levels
      const removedSkills = originalSkillTypes.filter(
        (type) => !newSkillTypes.includes(type),
      );
      if (removedSkills.length > 0) {
        await deleteSkillLevels.mutateAsync(removedSkills);
      }

      // Upsert skill levels
      if (skillLevels.length > 0) {
        await upsertSkillLevels.mutateAsync(skillLevels);
      }

      router.back();
    } catch {
      Alert.alert("Error", "Failed to update profile. Please try again.");
    }
  };

  // Check if there are any changes
  const hasActivitiesChanged =
    JSON.stringify(preferredActivities.sort()) !==
    JSON.stringify((profile?.preferred_activities || []).sort());
  const hasSkillsChanged =
    JSON.stringify(
      skillLevels.sort((a, b) =>
        a.activity_type.localeCompare(b.activity_type),
      ),
    ) !==
    JSON.stringify(
      (profile?.skill_levels || [])
        .map((s) => ({
          activity_type: s.activity_type,
          skill_level: s.skill_level,
        }))
        .sort((a, b) => a.activity_type.localeCompare(b.activity_type)),
    );
  const hasChanges = isDirty || hasActivitiesChanged || hasSkillsChanged;

  if (isLoadingProfile) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Edit Profile",
          headerLeft: () => (
            <Pressable onPress={() => router.back()} className="p-2">
              <ChevronLeft size={24} className="text-foreground" />
            </Pressable>
          ),
          headerRight: () => (
            <Button
              variant="ghost"
              size="sm"
              onPress={handleSubmit(onSubmit)}
              disabled={isSaving || !hasChanges}
            >
              <ButtonText
                className={cn(
                  "font-semibold",
                  hasChanges ? "text-primary" : "text-muted-foreground",
                )}
              >
                {isSaving ? "Saving..." : "Save"}
              </ButtonText>
            </Button>
          ),
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-background"
      >
        <SafeAreaView className="flex-1" edges={["bottom"]}>
          <ScrollView
            className="flex-1"
            contentContainerClassName="pb-8"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar Section */}
            <View className="items-center py-6">
              <AvatarPicker
                currentImageUrl={avatarUrl}
                name={displayName}
                onImageSelected={handleImageSelected}
                onRemove={handleRemoveAvatar}
                isUploading={uploadAvatar.isPending || deleteAvatar.isPending}
              />
            </View>

            {/* Basic Info Section */}
            <Section title="Basic Info" className="px-4">
              {/* Display Name */}
              <View className="gap-2">
                <Label nativeID="display-name-label">
                  Display Name <Text className="text-destructive">*</Text>
                </Label>
                <Controller
                  control={control}
                  name="display_name"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      aria-labelledby="display-name-label"
                      placeholder="Enter your display name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize="words"
                      className={cn(
                        errors.display_name && "border-destructive",
                      )}
                    />
                  )}
                />
                {errors.display_name && (
                  <Text className="text-sm text-destructive">
                    {errors.display_name.message}
                  </Text>
                )}
              </View>

              {/* Bio */}
              <View className="mt-4 gap-2">
                <Label nativeID="bio-label">Bio</Label>
                <Controller
                  control={control}
                  name="bio"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Textarea
                      aria-labelledby="bio-label"
                      placeholder="Tell others about yourself..."
                      value={value || ""}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      maxLength={BIO_MAX_LENGTH}
                      className={cn(errors.bio && "border-destructive")}
                    />
                  )}
                />
                <CharacterCounter
                  current={bioValue.length}
                  max={BIO_MAX_LENGTH}
                />
                {errors.bio && (
                  <Text className="text-sm text-destructive">
                    {errors.bio.message}
                  </Text>
                )}
              </View>
            </Section>

            {/* Contact Info Section */}
            <Section title="Contact" className="mt-6 px-4">
              {/* Phone Number */}
              <View className="gap-2">
                <Label nativeID="phone-label">
                  Phone Number{" "}
                  {phoneRequired ? (
                    <Text className="text-destructive">*</Text>
                  ) : (
                    "(optional)"
                  )}
                </Label>
                <Controller
                  control={control}
                  name="phone_number"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      aria-labelledby="phone-label"
                      placeholder="+1234567890"
                      value={value || ""}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="phone-pad"
                      className={cn(
                        errors.phone_number && "border-destructive",
                      )}
                    />
                  )}
                />
                {errors.phone_number && (
                  <Text className="text-sm text-destructive">
                    {errors.phone_number.message}
                  </Text>
                )}
              </View>

              {/* Contact Preference */}
              <View className="mt-4 gap-3">
                <Label>Contact Preference</Label>
                <Controller
                  control={control}
                  name="contact_preference"
                  render={({ field: { onChange, value } }) => (
                    <RadioGroup value={value} onValueChange={onChange}>
                      {CONTACT_PREFERENCES.map((pref) => (
                        <Pressable
                          key={pref.value}
                          onPress={() => onChange(pref.value)}
                          className={cn(
                            "flex-row items-center gap-3 rounded-lg border p-3",
                            value === pref.value
                              ? "border-primary bg-primary/10"
                              : "border-border bg-card",
                          )}
                        >
                          <RadioGroupItem
                            value={pref.value}
                            aria-labelledby={`pref-${pref.value}`}
                          />
                          <Label
                            nativeID={`pref-${pref.value}`}
                            className="flex-1"
                          >
                            {pref.label}
                          </Label>
                        </Pressable>
                      ))}
                    </RadioGroup>
                  )}
                />
              </View>
            </Section>

            {/* Preferred Activities Section */}
            <Section title="Activities" className="mt-6 px-4">
              <ActivityCheckboxGroup
                selectedActivities={preferredActivities}
                onToggle={handleActivityToggle}
              />
            </Section>

            {/* Skill Levels Section */}
            {preferredActivities.length > 0 && (
              <Section title="Skill Levels" className="mt-6 px-4">
                <SkillLevelGroup
                  activities={preferredActivities}
                  skillLevels={skillLevels}
                  onSkillChange={handleSkillChange}
                />
              </Section>
            )}

            {/* Bottom Save Button (backup for users who don't see header) */}
            <View className="mt-8 px-4">
              <Button
                onPress={handleSubmit(onSubmit)}
                disabled={isSaving || !hasChanges}
              >
                <ButtonText>
                  {isSaving ? "Saving..." : "Save Changes"}
                </ButtonText>
              </Button>
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </>
  );
}
