import * as React from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Check } from "lucide-react-native";
import { addHours } from "date-fns";

import { Text } from "@/components/ui/text";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button, ButtonText } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { ActivitySelector } from "@/components/game/ActivitySelector";
import { SkillLevelSelector } from "@/components/game/SkillLevelSelector";
import { createGameSchema, CreateGameFormData } from "@/lib/validation";
import { useCreateGame } from "@/hooks/queries/useGames";
import { useLocationPickerStore } from "@/stores/locationPickerStore";
import { ActivityType, SkillLevel } from "@/types";

export default function CreateHangoutScreen() {
  const router = useRouter();
  const { selectedLocation, clearSelectedLocation } = useLocationPickerStore();

  const { mutate: createGame, isPending } = useCreateGame();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateGameFormData>({
    resolver: zodResolver(createGameSchema),
    defaultValues: {
      title: "",
      description: "",
      location_name: "",
      max_players: 2,
      scheduled_at: addHours(new Date(), 2),
      skill_level: "beginner",
    },
  });

  const locationLat = watch("location_lat");
  const locationLng = watch("location_lng");
  const hasLocation = locationLat !== undefined && locationLng !== undefined;

  // Handle returned location from map picker
  React.useEffect(() => {
    if (selectedLocation) {
      setValue("location_lat", selectedLocation.lat);
      setValue("location_lng", selectedLocation.lng);
      setValue("location_name", selectedLocation.address);
      clearSelectedLocation();
    }
  }, [selectedLocation, setValue, clearSelectedLocation]);

  const handleOpenMapPicker = () => {
    router.push({
      pathname: "/hangout/pick-location",
      params: {
        initialLat: locationLat?.toString(),
        initialLng: locationLng?.toString(),
      },
    });
  };

  const onSubmit = (data: CreateGameFormData) => {
    createGame(
      {
        activity_type: data.activity_type,
        title: data.title,
        description: data.description || undefined,
        scheduled_at: data.scheduled_at.toISOString(),
        location_name: data.location_name,
        location_lat: data.location_lat,
        location_lng: data.location_lng,
        max_players: data.max_players,
        skill_level: data.skill_level,
      },
      {
        onSuccess: () => {
          Alert.alert("Success", "Hangout created successfully!", [
            {
              text: "OK",
              onPress: () => router.replace("/(tabs)/my-hangouts"),
            },
          ]);
        },
        onError: (error) => {
          Alert.alert("Error", error.message || "Failed to create hangout.");
        },
      },
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="p-4 pb-8"
          keyboardShouldPersistTaps="handled"
        >
          {/* Activity Type */}
          <View className="mb-6">
            <Label className="mb-2">Activity *</Label>
            <Controller
              control={control}
              name="activity_type"
              render={({ field: { onChange, value } }) => (
                <ActivitySelector
                  value={value as ActivityType | null}
                  onChange={onChange}
                  error={errors.activity_type?.message}
                />
              )}
            />
          </View>

          {/* Skill Level */}
          <View className="mb-4">
            <Label className="mb-2">Skill Level *</Label>
            <Controller
              control={control}
              name="skill_level"
              render={({ field: { onChange, value } }) => (
                <SkillLevelSelector
                  value={value as SkillLevel | undefined}
                  onChange={onChange}
                  error={errors.skill_level?.message}
                />
              )}
            />
          </View>

          {/* Max Players */}
          <View className="mb-6">
            <Label className="mb-2">Max Players *</Label>
            <Controller
              control={control}
              name="max_players"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="e.g., 2"
                  value={value !== undefined ? String(value) : ""}
                  onChangeText={(text) => {
                    const digitsOnly = text.replace(/[^0-9]/g, "");
                    if (digitsOnly === "") {
                      onChange(undefined);
                    } else {
                      onChange(parseInt(digitsOnly, 10));
                    }
                  }}
                  onBlur={onBlur}
                  keyboardType="number-pad"
                  returnKeyType="done"
                  maxLength={2}
                />
              )}
            />
            {errors.max_players && (
              <Text className="mt-1.5 text-sm text-destructive">
                {errors.max_players.message}
              </Text>
            )}
          </View>

          {/* Title */}
          <View className="mb-4">
            <Label className="mb-2">Title *</Label>
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="e.g., Sunday Bowling Session"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  returnKeyType="next"
                  maxLength={100}
                />
              )}
            />
            {errors.title && (
              <Text className="mt-1.5 text-sm text-destructive">
                {errors.title.message}
              </Text>
            )}
          </View>

          {/* Description */}
          <View className="mb-4">
            <Label className="mb-2">Description</Label>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Textarea
                  placeholder="Tell others about your hangout..."
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  maxLength={500}
                  numberOfLines={3}
                />
              )}
            />
            {errors.description && (
              <Text className="mt-1.5 text-sm text-destructive">
                {errors.description.message}
              </Text>
            )}
          </View>

          {/* Date & Time */}
          <View className="mb-4">
            <Label className="mb-2">Date & Time *</Label>
            <Controller
              control={control}
              name="scheduled_at"
              render={({ field: { onChange, value } }) => (
                <DatePicker
                  value={value}
                  onChange={onChange}
                  mode="datetime"
                  minimumDate={addHours(new Date(), 1)}
                  placeholder="Select date and time"
                />
              )}
            />
            {errors.scheduled_at && (
              <Text className="mt-1.5 text-sm text-destructive">
                {errors.scheduled_at.message}
              </Text>
            )}
          </View>

          {/* Location */}
          <View className="mb-4">
            <Label className="mb-2">Location *</Label>

            {/* Select on Map Button */}
            <Pressable
              onPress={handleOpenMapPicker}
              className="flex-row items-center gap-2 rounded-md border border-input bg-background px-3 py-3 active:opacity-70"
            >
              <MapPin size={18} color={hasLocation ? "#22c55e" : "#6B7280"} />
              <Text
                className={
                  hasLocation
                    ? "flex-1 text-sm"
                    : "flex-1 text-sm text-muted-foreground"
                }
              >
                {hasLocation ? "Change location" : "Select on Map"}
              </Text>
              {hasLocation && <Check size={18} color="#22c55e" />}
            </Pressable>

            {/* Show selected location */}
            {hasLocation && (
              <View className="mt-2 rounded-md bg-muted/50 p-3">
                <Text className="text-base">{watch("location_name")}</Text>
                <Text className="mt-2 text-xs text-muted-foreground">
                  {locationLat?.toFixed(6)}, {locationLng?.toFixed(6)}
                </Text>
              </View>
            )}

            {(errors.location_lat || errors.location_lng) && !hasLocation && (
              <Text className="mt-1.5 text-sm text-destructive">
                Please select a location on the map
              </Text>
            )}
            {errors.location_name && hasLocation && (
              <Text className="mt-1.5 text-sm text-destructive">
                {errors.location_name.message}
              </Text>
            )}
          </View>

          {/* Submit Button */}
          <Button
            onPress={handleSubmit(onSubmit)}
            disabled={isPending}
            className="w-full"
          >
            <ButtonText>
              {isPending ? "Creating..." : "Create Hangout"}
            </ButtonText>
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
