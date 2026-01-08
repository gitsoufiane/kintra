import { useState, useEffect } from "react";
import {
  View,
  FlatList,
  RefreshControl,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { MapPin, Settings } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  GameCard,
  ActivityFilter,
  DistanceFilter,
  EmptyGamesState,
  GameCardSkeletonList,
} from "@/components/game";
import {
  UserCard,
  EmptyPeopleState,
  SkillLevelFilter,
} from "@/components/people";
import { useGames, usePeopleNearby } from "@/hooks/queries";
import { ActivityType, SkillLevel } from "@/types";

const DISCOVER_SEGMENTS = [
  { label: "Hangouts", value: "hangouts" },
  { label: "People", value: "people" },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const [activeSegment, setActiveSegment] = useState("hangouts");

  // Filter state for Hangouts
  const [activityFilter, setActivityFilter] = useState<ActivityType | null>(
    null,
  );
  const [maxDistance, setMaxDistance] = useState(10);

  // Filter state for People
  const [peopleActivityFilter, setPeopleActivityFilter] =
    useState<ActivityType | null>(null);
  const [peopleSkillFilter, setPeopleSkillFilter] = useState<SkillLevel | null>(
    null,
  );
  const [peopleMaxDistance, setPeopleMaxDistance] = useState(10);

  // Location state
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  // Fetch games
  const {
    data: games,
    isLoading: isLoadingGames,
    isRefetching: isRefetchingGames,
    refetch: refetchGames,
    isError: isGamesError,
  } = useGames({
    userLat: location?.lat || 0,
    userLng: location?.lng || 0,
    activityType: activityFilter,
    maxDistance,
    enabled: !!location,
  });

  // Fetch people
  const {
    data: people,
    isLoading: isLoadingPeople,
    isRefetching: isRefetchingPeople,
    refetch: refetchPeople,
    isError: isPeopleError,
  } = usePeopleNearby({
    userLat: location?.lat || 0,
    userLng: location?.lng || 0,
    activityType: peopleActivityFilter,
    skillLevel: peopleSkillFilter,
    maxDistance: peopleMaxDistance,
    enabled: !!location && activeSegment === "people",
  });

  // Request location permission on mount
  useEffect(() => {
    const requestLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setLocationError("Location permission denied");
          setIsLoadingLocation(false);
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        setLocation({
          lat: currentLocation.coords.latitude,
          lng: currentLocation.coords.longitude,
        });
        setLocationError(null);
      } catch (error) {
        console.error("Error getting location:", error);
        setLocationError("Failed to get location");
      } finally {
        setIsLoadingLocation(false);
      }
    };

    requestLocation();
  }, []);

  const handleOpenSettings = () => {
    if (Platform.OS === "ios") {
      Linking.openURL("app-settings:");
    } else {
      Linking.openSettings();
    }
  };

  const handleCreateHangout = () => {
    router.push("/hangout/create");
  };

  const handleGamePress = (gameId: string) => {
    router.push(`/hangout/${gameId}`);
  };

  const handleUserPress = (userId: string) => {
    router.push(`/profile/${userId}`);
  };

  // Location Permission Error State
  const renderLocationError = () => (
    <View className="flex-1 items-center justify-center px-6">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-muted">
        <MapPin size={32} className="text-muted-foreground" />
      </View>
      <Text variant="h3" className="text-center">
        Location Required
      </Text>
      <Text variant="muted" className="mt-2 text-center">
        Enable location to see games near you.
      </Text>
      <Button className="mt-6" onPress={handleOpenSettings}>
        <Settings size={18} className="mr-2 text-primary-foreground" />
        <ButtonText>Open Settings</ButtonText>
      </Button>
    </View>
  );

  // Hangouts Tab Content
  const renderHangoutsContent = () => {
    // Location loading
    if (isLoadingLocation) {
      return (
        <View className="mt-4">
          <GameCardSkeletonList count={3} />
        </View>
      );
    }

    // Location error
    if (locationError) {
      return renderLocationError();
    }

    // Games loading
    if (isLoadingGames) {
      return (
        <View className="mt-4">
          <GameCardSkeletonList count={3} />
        </View>
      );
    }

    // Error state
    if (isGamesError) {
      return (
        <View className="flex-1 items-center justify-center px-6">
          <Text variant="h3" className="text-center">
            Something went wrong
          </Text>
          <Text variant="muted" className="mt-2 text-center">
            Failed to load games. Pull down to retry.
          </Text>
        </View>
      );
    }

    // Empty state
    if (!games || games.length === 0) {
      return <EmptyGamesState onCreatePress={handleCreateHangout} />;
    }

    // Games list
    return (
      <FlatList
        data={games}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <GameCard game={item} onPress={() => handleGamePress(item.id)} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingGames}
            onRefresh={refetchGames}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // People Tab Content
  const renderPeopleContent = () => {
    // Location loading
    if (isLoadingLocation) {
      return (
        <View className="mt-4">
          <GameCardSkeletonList count={3} />
        </View>
      );
    }

    // Location error
    if (locationError) {
      return renderLocationError();
    }

    // People loading
    if (isLoadingPeople) {
      return (
        <View className="mt-4">
          <GameCardSkeletonList count={3} />
        </View>
      );
    }

    // Error state
    if (isPeopleError) {
      return (
        <View className="flex-1 items-center justify-center px-6">
          <Text variant="h3" className="text-center">
            Something went wrong
          </Text>
          <Text variant="muted" className="mt-2 text-center">
            Failed to load people. Pull down to retry.
          </Text>
        </View>
      );
    }

    // Empty state
    if (!people || people.length === 0) {
      return <EmptyPeopleState />;
    }

    // People list
    return (
      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <UserCard user={item} onPress={() => handleUserPress(item.id)} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingPeople}
            onRefresh={refetchPeople}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">Discover</Text>

        <SegmentedControl
          segments={DISCOVER_SEGMENTS}
          value={activeSegment}
          onChange={setActiveSegment}
          className="mt-4"
        />

        {activeSegment === "hangouts" && (
          <>
            {/* Activity Filter */}
            <ActivityFilter
              selected={activityFilter}
              onChange={setActivityFilter}
              className="mt-4"
            />

            {/* Distance Filter */}
            <DistanceFilter
              value={maxDistance}
              onChange={setMaxDistance}
              className="mt-3"
            />
          </>
        )}

        {activeSegment === "people" && (
          <>
            {/* Activity Filter */}
            <ActivityFilter
              selected={peopleActivityFilter}
              onChange={setPeopleActivityFilter}
              className="mt-4"
            />

            {/* Skill Level Filter */}
            <SkillLevelFilter
              selected={peopleSkillFilter}
              onChange={setPeopleSkillFilter}
              className="mt-3"
            />

            {/* Distance Filter */}
            <DistanceFilter
              value={peopleMaxDistance}
              onChange={setPeopleMaxDistance}
              className="mt-3"
            />
          </>
        )}

        <View className="mt-4 flex-1">
          {activeSegment === "hangouts"
            ? renderHangoutsContent()
            : renderPeopleContent()}
        </View>
      </View>
    </SafeAreaView>
  );
}
