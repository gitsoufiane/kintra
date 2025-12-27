import React from "react";
import { View, Alert, ActivityIndicator } from "react-native";
import * as Location from "expo-location";
import { MapPin, X } from "lucide-react-native";

import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface LocationInputProps {
  city: string;
  state: string;
  onLocationChange: (city: string, state: string) => void;
}

export function LocationInput({
  city,
  state,
  onLocationChange,
}: LocationInputProps) {
  const [isLoadingLocation, setIsLoadingLocation] = React.useState(false);

  const handleUseCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Please enable location permissions in your device settings to use this feature.",
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const results = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (results.length > 0) {
        const place = results[0];
        const detectedCity = place.city || place.subregion || "";
        const detectedState = place.region || "";
        onLocationChange(detectedCity, detectedState);
      } else {
        Alert.alert("Location Error", "Unable to determine your location.");
      }
    } catch (error) {
      console.error("Location error:", error);
      Alert.alert(
        "Location Error",
        "Failed to get your current location. Please try again.",
      );
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleClearLocation = () => {
    onLocationChange("", "");
  };

  const hasLocation = city || state;
  const locationText = [city, state].filter(Boolean).join(", ");

  return (
    <View className="gap-3">
      {hasLocation ? (
        <Card className="flex-row items-center justify-between p-4">
          <View className="flex-1 flex-row items-center gap-3">
            <MapPin size={20} className="text-primary" />
            <Text className="flex-1 font-medium">{locationText}</Text>
          </View>
          <Button
            variant="ghost"
            size="sm"
            onPress={handleClearLocation}
            className="h-8 w-8 p-0"
          >
            <X size={18} className="text-muted-foreground" />
          </Button>
        </Card>
      ) : (
        <Button
          variant="outline"
          onPress={handleUseCurrentLocation}
          disabled={isLoadingLocation}
        >
          {isLoadingLocation ? (
            <ActivityIndicator size="small" className="mr-2" />
          ) : (
            <MapPin size={18} className="mr-2 text-foreground" />
          )}
          <ButtonText>
            {isLoadingLocation ? "Getting location..." : "Use Current Location"}
          </ButtonText>
        </Button>
      )}
    </View>
  );
}
