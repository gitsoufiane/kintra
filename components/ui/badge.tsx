import * as React from "react";
import { View, type ViewProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { TextClassContext } from "./text";
import { View as SlotView } from "@rn-primitives/slot";

const badgeVariants = cva(
  "flex-row items-center justify-center gap-1 rounded-full border px-2.5 py-0.5",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary",
        secondary: "border-transparent bg-secondary",
        destructive: "border-transparent bg-destructive",
        outline: "border-border",
        success: "border-transparent bg-success",
        warning: "border-transparent bg-warning",
        info: "border-transparent bg-info",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const badgeTextVariants = cva("text-xs font-medium", {
  variants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      destructive: "text-destructive-foreground",
      outline: "text-foreground",
      success: "text-success-foreground",
      warning: "text-warning-foreground",
      info: "text-info-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type BadgeProps = ViewProps &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
  };

const Badge = React.forwardRef<View, BadgeProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Component = asChild ? SlotView : View;
    return (
      <TextClassContext.Provider value={badgeTextVariants({ variant })}>
        <Component
          ref={ref}
          className={cn(badgeVariants({ variant }), className)}
          {...props}
        />
      </TextClassContext.Provider>
    );
  },
);
Badge.displayName = "Badge";

export { Badge, badgeVariants, badgeTextVariants };
export type { BadgeProps };
