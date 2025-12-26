import * as React from "react";
import * as LabelPrimitive from "@rn-primitives/label";
import { cn } from "@/lib/utils";

const Label = React.forwardRef<
  LabelPrimitive.TextRef,
  LabelPrimitive.TextProps
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Text
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none text-foreground",
      props.disabled && "opacity-70",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
