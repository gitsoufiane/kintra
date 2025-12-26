import * as React from "react";
import { Text as RNText } from "react-native";
import { cn } from "../../lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Text as SlotText } from "@rn-primitives/slot";

// Context for passing text styles from parent components (e.g., Badge)
const TextClassContext = React.createContext<string | undefined>(undefined);

const textVariants = cva("text-base text-foreground", {
  variants: {
    variant: {
      default: "",
      h1: "text-4xl font-extrabold tracking-tight",
      h2: "text-3xl font-semibold tracking-tight",
      h3: "text-2xl font-semibold tracking-tight",
      h4: "text-xl font-semibold tracking-tight",
      p: "leading-7",
      lead: "text-xl text-muted-foreground",
      large: "text-lg font-semibold",
      small: "text-sm font-medium leading-none",
      muted: "text-sm text-muted-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type TextProps = React.ComponentPropsWithoutRef<typeof RNText> &
  VariantProps<typeof textVariants> & {
    asChild?: boolean;
  };

const Text = React.forwardRef<React.ElementRef<typeof RNText>, TextProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? SlotText : RNText;
    const textClass = React.useContext(TextClassContext);
    return (
      <Comp
        ref={ref}
        className={cn(
          textVariants({ variant }),
          textClass,
          className
        )}
        {...props}
      />
    );
  },
);
Text.displayName = "Text";

export { Text, TextClassContext, textVariants };
export type { TextProps };
