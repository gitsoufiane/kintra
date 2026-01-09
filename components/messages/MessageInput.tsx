import { useState } from "react";
import { View, TextInput, Pressable } from "react-native";
import { Send } from "lucide-react-native";
import { cn } from "@/lib/utils";

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageInput({
  onSend,
  disabled = false,
  placeholder = "Type a message...",
}: MessageInputProps) {
  const [text, setText] = useState("");

  const handleSend = () => {
    const trimmedText = text.trim();
    if (trimmedText && !disabled) {
      onSend(trimmedText);
      setText("");
    }
  };

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <View className="flex-row items-end gap-2 border-t border-border bg-background px-4 py-3">
      <TextInput
        className={cn(
          "max-h-[120px] min-h-[40px] flex-1 rounded-full border border-input bg-muted px-4 py-2 text-base text-foreground",
          disabled && "opacity-50",
        )}
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        multiline
        editable={!disabled}
        onSubmitEditing={handleSend}
        blurOnSubmit={false}
      />
      <Pressable
        testID="send-button"
        onPress={handleSend}
        disabled={!canSend}
        className={cn(
          "size-10 items-center justify-center rounded-full",
          canSend ? "bg-primary" : "bg-muted",
        )}
      >
        <Send size={20} color={canSend ? "#FFFFFF" : "#9CA3AF"} />
      </Pressable>
    </View>
  );
}
