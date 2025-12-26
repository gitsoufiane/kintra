import * as React from "react";
import { Platform, Pressable, View } from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import { Calendar, Clock } from "lucide-react-native";
import { cn } from "@/lib/utils";
import { Text } from "./text";

interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  mode?: "date" | "time" | "datetime";
  label?: string;
  error?: string;
  placeholder?: string;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  minimumDate,
  maximumDate,
  mode = "datetime",
  placeholder,
  className,
}: DatePickerProps) {
  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const [showTimePicker, setShowTimePicker] = React.useState(false);
  const [tempDate, setTempDate] = React.useState<Date>(value);

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
      setShowTimePicker(false);
    }

    if (event.type === "dismissed") {
      return;
    }

    if (selectedDate) {
      if (mode === "datetime" && showDatePicker && Platform.OS === "android") {
        // On Android, after selecting date, show time picker
        setTempDate(selectedDate);
        setShowDatePicker(false);
        setTimeout(() => setShowTimePicker(true), 100);
      } else if (mode === "datetime" && showTimePicker) {
        // Combine temp date with selected time
        const finalDate = new Date(tempDate);
        finalDate.setHours(selectedDate.getHours());
        finalDate.setMinutes(selectedDate.getMinutes());
        onChange(finalDate);
      } else {
        onChange(selectedDate);
      }
    }
  };

  const handlePress = () => {
    if (mode === "time") {
      setShowTimePicker(true);
    } else {
      setShowDatePicker(true);
    }
  };

  const formatValue = () => {
    if (!value) return placeholder || "Select date and time";

    switch (mode) {
      case "date":
        return format(value, "EEE, MMM d, yyyy");
      case "time":
        return format(value, "h:mm a");
      case "datetime":
      default:
        return format(value, "EEE, MMM d, yyyy 'at' h:mm a");
    }
  };

  const Icon = mode === "time" ? Clock : Calendar;

  return (
    <View className={className}>
      <Pressable
        onPress={handlePress}
        className={cn(
          "flex h-11 w-full flex-row items-center rounded-md border border-input bg-background px-3 py-2 shadow-sm",
          "active:opacity-70",
        )}
      >
        <Icon size={18} color="#9CA3AF" className="mr-2" />
        <Text
          className={cn(
            "flex-1 text-base",
            value ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {formatValue()}
        </Text>
      </Pressable>

      {/* iOS uses inline picker via modal-like overlay */}
      {Platform.OS === "ios" && (showDatePicker || showTimePicker) && (
        <View className="mt-2 overflow-hidden rounded-md border border-input bg-background">
          <DateTimePicker
            value={value || new Date()}
            mode={mode === "datetime" ? "datetime" : mode}
            display="spinner"
            onChange={handleDateChange}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            textColor="#000"
          />
          <Pressable
            onPress={() => {
              setShowDatePicker(false);
              setShowTimePicker(false);
            }}
            className="border-t border-input py-3"
          >
            <Text className="text-center font-semibold text-primary">Done</Text>
          </Pressable>
        </View>
      )}

      {/* Android uses native dialogs */}
      {Platform.OS === "android" && showDatePicker && (
        <DateTimePicker
          value={tempDate || value || new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}

      {Platform.OS === "android" && showTimePicker && (
        <DateTimePicker
          value={tempDate || value || new Date()}
          mode="time"
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate}
        />
      )}
    </View>
  );
}
