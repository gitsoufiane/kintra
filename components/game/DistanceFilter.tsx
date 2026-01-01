import { View } from "react-native";
import { MapPin } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface DistanceFilterProps {
  value: number;
  onChange: (distance: number) => void;
  className?: string;
}

const DISTANCE_OPTIONS = [
  { value: 5, label: "5 km" },
  { value: 10, label: "10 km" },
  { value: 25, label: "25 km" },
  { value: 50, label: "50 km" },
];

export function DistanceFilter({
  value,
  onChange,
  className,
}: DistanceFilterProps) {
  const selectedOption = DISTANCE_OPTIONS.find((opt) => opt.value === value);

  return (
    <View className={cn("flex-row items-center gap-2", className)}>
      <MapPin size={16} className="text-muted-foreground" />
      <Text variant="small" className="text-muted-foreground">
        Within
      </Text>
      <Select
        value={
          selectedOption
            ? {
                value: String(selectedOption.value),
                label: selectedOption.label,
              }
            : undefined
        }
        onValueChange={(option) => {
          if (option) {
            onChange(Number(option.value));
          }
        }}
      >
        <SelectTrigger className="h-8 w-24 px-2">
          <SelectValue placeholder="Distance" />
        </SelectTrigger>
        <SelectContent>
          {DISTANCE_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={String(option.value)}
              label={option.label}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </View>
  );
}
