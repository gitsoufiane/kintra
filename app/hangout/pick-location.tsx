import * as React from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import MapView, { Region } from "react-native-maps";
import * as Location from "expo-location";
import { MapPin } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { useLocationPickerStore } from "@/stores/locationPickerStore";

const DEFAULT_REGION = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function PickLocationScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    initialLat?: string;
    initialLng?: string;
  }>();

  const [region, setRegion] = React.useState<Region>(() => {
    if (params.initialLat && params.initialLng) {
      return {
        latitude: parseFloat(params.initialLat),
        longitude: parseFloat(params.initialLng),
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }
    return DEFAULT_REGION;
  });

  const [address, setAddress] = React.useState<string>("");
  const [isLoadingAddress, setIsLoadingAddress] = React.useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = React.useState(true);

  // Get user's current location on mount
  React.useEffect(() => {
    const getCurrentLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setIsLoadingLocation(false);
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        // Only update if no initial coordinates were passed
        if (!params.initialLat && !params.initialLng) {
          setRegion({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        }
      } catch (error) {
        console.error("Error getting location:", error);
      } finally {
        setIsLoadingLocation(false);
      }
    };

    getCurrentLocation();
  }, [params.initialLat, params.initialLng]);

  // Reverse geocode when region changes
  const reverseGeocode = React.useCallback(async (lat: number, lng: number) => {
    setIsLoadingAddress(true);
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      if (results.length > 0) {
        const place = results[0];
        const parts = [
          place.name,
          place.street,
          place.city,
          place.region,
        ].filter(Boolean);
        setAddress(parts.join(", ") || "Unknown location");
      } else {
        setAddress("Unknown location");
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      setAddress("Unable to get address");
    } finally {
      setIsLoadingAddress(false);
    }
  }, []);

  // Debounce the geocoding
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const handleRegionChangeComplete = React.useCallback(
    (newRegion: Region) => {
      setRegion(newRegion);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        reverseGeocode(newRegion.latitude, newRegion.longitude);
      }, 500);
    },
    [reverseGeocode],
  );

  // Initial geocode
  React.useEffect(() => {
    if (!isLoadingLocation) {
      reverseGeocode(region.latitude, region.longitude);
    }
  }, [isLoadingLocation, region.latitude, region.longitude, reverseGeocode]);

  const handleConfirm = () => {
    useLocationPickerStore.getState().setSelectedLocation({
      lat: region.latitude,
      lng: region.longitude,
      address: address,
    });
    router.back();
  };

  if (isLoadingLocation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text className="mt-4 text-muted-foreground">Getting location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={handleRegionChangeComplete}
        showsUserLocation
        showsMyLocationButton
      />

      {/* Center pin overlay */}
      <View style={styles.pinContainer} pointerEvents="none">
        <MapPin size={40} color="#000" fill="#ef4444" />
      </View>

      {/* Address card at bottom */}
      <View style={[styles.bottomCard, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.addressContainer}>
          {isLoadingAddress ? (
            <ActivityIndicator size="small" />
          ) : (
            <Text className="text-center text-base" numberOfLines={2}>
              {address}
            </Text>
          )}
        </View>

        <Text className="mb-3 text-center text-xs text-muted-foreground">
          {region.latitude.toFixed(6)}, {region.longitude.toFixed(6)}
        </Text>

        <Button onPress={handleConfirm} className="w-full">
          <ButtonText>Confirm Location</ButtonText>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  map: {
    flex: 1,
  },
  pinContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -20,
    marginTop: -40,
  },
  bottomCard: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  addressContainer: {
    minHeight: 48,
    justifyContent: "center",
    marginBottom: 8,
  },
});
