import * as React from "react";
import { Pressable, View } from "react-native";
import { cn } from "../../lib/utils";
import { Plus } from "lucide-react-native";

type FABProps = React.ComponentPropsWithoutRef<typeof Pressable> & {
  icon?: React.ReactNode;
};

const FAB = React.forwardRef<React.ElementRef<typeof Pressable>, FABProps>(
  ({ className, icon, ...props }, ref) => {
    return (
      <View className="absolute bottom-6 right-4">
        <Pressable
          ref={ref}
          className={cn(
            "h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg active:opacity-90",
            className,
          )}
          {...props}
        >
          {icon ?? <Plus size={24} color="white" />}
        </Pressable>
      </View>
    );
  },
);
FAB.displayName = "FAB";

export { FAB };
export type { FABProps };
