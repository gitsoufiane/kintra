import * as React from "react";
import { Platform, TextInput, type TextInputProps } from "react-native";
import { cn } from "@/lib/utils";

interface TextareaProps extends TextInputProps {
  placeholderClassName?: string;
}

const Textarea = React.forwardRef<TextInput, TextareaProps>(
  (
    {
      className,
      placeholderClassName,
      multiline = true,
      numberOfLines = Platform.select({ web: 4, default: 4 }),
      placeholderTextColor,
      ...props
    },
    ref,
  ) => {
    return (
      <TextInput
        ref={ref}
        className={cn(
          "flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground shadow-sm",
          "placeholder:text-muted-foreground",
          props.editable === false && "opacity-50",
          Platform.select({
            web: "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          }),
          className,
        )}
        placeholderTextColor={placeholderTextColor ?? "#9CA3AF"}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical="top"
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
