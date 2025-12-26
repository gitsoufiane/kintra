import { View } from "react-native";
import { Search, Plus } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";

interface EmptyGamesStateProps {
  onCreatePress: () => void;
}

export function EmptyGamesState({ onCreatePress }: EmptyGamesStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-6 py-12">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Search size={32} className="text-muted-foreground" />
      </View>
      <Text variant="h3" className="text-center">
        No games found nearby
      </Text>
      <Text variant="muted" className="mt-2 text-center">
        Try a different filter or create your own hangout!
      </Text>
      <Button className="mt-6" onPress={onCreatePress}>
        <Plus size={18} className="mr-2 text-primary-foreground" />
        <ButtonText>Create Hangout</ButtonText>
      </Button>
    </View>
  );
}
