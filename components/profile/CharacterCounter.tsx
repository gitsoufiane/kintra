import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface CharacterCounterProps {
  current: number;
  max: number;
}

export function CharacterCounter({ current, max }: CharacterCounterProps) {
  const percentage = (current / max) * 100;

  return (
    <Text
      className={cn(
        "text-right text-sm",
        percentage >= 100
          ? "text-destructive"
          : percentage >= 80
            ? "text-orange-500"
            : "text-muted-foreground",
      )}
    >
      {current}/{max}
    </Text>
  );
}
