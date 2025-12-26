import { useState } from "react";
import { View, Pressable, Modal } from "react-native";
import { MapPin, ChevronDown, Check } from "lucide-react-native";
import { Text } from "@/components/ui/text";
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
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = DISTANCE_OPTIONS.find((opt) => opt.value === value);

  const handleSelect = (distance: number) => {
    onChange(distance);
    setIsOpen(false);
  };

  return (
    <View className={cn("flex-row items-center gap-2", className)}>
      <MapPin size={16} className="text-muted-foreground" />
      <Text variant="small" className="text-muted-foreground">
        Within
      </Text>
      <Pressable
        onPress={() => setIsOpen(true)}
        className="flex-row items-center gap-1 rounded-md border border-input bg-background px-2 py-1 active:bg-accent"
      >
        <Text variant="small" className="font-medium">
          {selectedOption?.label || "10 km"}
        </Text>
        <ChevronDown size={14} className="text-muted-foreground" />
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable
          className="flex-1 items-center justify-center bg-black/50"
          onPress={() => setIsOpen(false)}
        >
          <View className="w-48 rounded-lg border border-border bg-card p-1 shadow-lg">
            {DISTANCE_OPTIONS.map((option) => {
              const isSelected = option.value === value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => handleSelect(option.value)}
                  className={cn(
                    "flex-row items-center justify-between rounded-md px-3 py-2",
                    "active:bg-accent",
                  )}
                >
                  <Text
                    className={cn(
                      "text-sm",
                      isSelected && "font-semibold text-primary",
                    )}
                  >
                    {option.label}
                  </Text>
                  {isSelected && <Check size={16} className="text-primary" />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
