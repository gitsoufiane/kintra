import { Text } from "@/components/ui/text";
import { getTimeRemainingLabel, TimeRemainingVariant } from "@/lib/gameStatus";
import { cn } from "@/lib/utils";

interface TimeRemainingBadgeProps {
  scheduledAt: string;
  className?: string;
}

const variantClasses: Record<TimeRemainingVariant, string> = {
  upcoming: "text-muted-foreground",
  imminent: "text-orange-600 font-medium",
  now: "text-green-600 font-semibold",
  past: "text-muted-foreground italic",
};

export function TimeRemainingBadge({
  scheduledAt,
  className,
}: TimeRemainingBadgeProps) {
  const { label, variant } = getTimeRemainingLabel(scheduledAt);

  return (
    <Text variant="small" className={cn(variantClasses[variant], className)}>
      {label}
    </Text>
  );
}
