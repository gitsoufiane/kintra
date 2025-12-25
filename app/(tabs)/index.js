import { View, ScrollView } from "react-native";
import { Text } from "../../components/ui/text";
import { Button, ButtonText } from "../../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "../../components/ui/card";

export default function HomeScreen() {
  return (
    <ScrollView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center gap-6 p-6">
        <Text variant="h1">Welcome to KINTRA</Text>
        <Text variant="muted">NativeWind + React Native Reusables</Text>

        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>
              Your UI components are ready to use
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Text variant="p">
              This card demonstrates the Card, Text, and Button components from
              React Native Reusables styled with NativeWind.
            </Text>
          </CardContent>
          <CardFooter className="gap-3">
            <Button variant="default">
              <ButtonText>Primary</ButtonText>
            </Button>
            <Button variant="outline">
              <ButtonText variant="outline">Outline</ButtonText>
            </Button>
          </CardFooter>
        </Card>

        <View className="flex-row flex-wrap justify-center gap-3">
          <Button variant="secondary">
            <ButtonText variant="secondary">Secondary</ButtonText>
          </Button>
          <Button variant="destructive">
            <ButtonText variant="destructive">Destructive</ButtonText>
          </Button>
          <Button variant="ghost">
            <ButtonText variant="ghost">Ghost</ButtonText>
          </Button>
          <Button variant="link">
            <ButtonText variant="link">Link</ButtonText>
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}
