import * as React from "react";
import { Platform, TextInput, type TextInputProps } from "react-native";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<TextInput, TextInputProps>(
  ({ className, placeholderTextColor, ...props }, ref) => {
    return (
      <TextInput
        ref={ref}
        className={cn(
          "flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground shadow-sm",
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
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
