import * as React from "react";
import * as CheckboxPrimitive from "@rn-primitives/checkbox";
import type { RootProps } from "@rn-primitives/checkbox";
import { Check } from "lucide-react-native";
import { Platform } from "react-native";
import { cn } from "@/lib/utils";

interface CheckboxProps extends RootProps {
  checkedClassName?: string;
  indicatorClassName?: string;
  iconClassName?: string;
}

const Checkbox = React.forwardRef<CheckboxPrimitive.RootRef, CheckboxProps>(
  (
    {
      className,
      checkedClassName,
      indicatorClassName,
      iconClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <CheckboxPrimitive.Root
        ref={ref}
        className={cn(
          "h-5 w-5 shrink-0 rounded border border-input bg-background shadow-sm",
          Platform.select({
            web: "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            native: "overflow-hidden",
          }),
          props.checked && cn("border-primary bg-primary", checkedClassName),
          props.disabled && "opacity-50",
          className,
        )}
        {...props}
      >
        <CheckboxPrimitive.Indicator
          className={cn(
            "h-full w-full items-center justify-center",
            indicatorClassName,
          )}
        >
          <Check
            size={14}
            strokeWidth={Platform.OS === "web" ? 2.5 : 3}
            className={cn("text-primary-foreground", iconClassName)}
          />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
export type { CheckboxProps };
