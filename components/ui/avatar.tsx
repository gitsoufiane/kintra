import { cn } from "@/lib/utils";
import * as AvatarPrimitive from "@rn-primitives/avatar";

type AvatarProps = Omit<AvatarPrimitive.RootProps, "alt"> &
  React.RefAttributes<AvatarPrimitive.RootRef> & {
    alt?: string;
  };

function Avatar({ className, alt = "", ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      alt={alt}
      className={cn(
        "relative flex size-10 shrink-0 overflow-hidden rounded-full",
        className,
      )}
      {...props}
    />
  );
}

function AvatarImage({
  className,
  ...props
}: AvatarPrimitive.ImageProps & React.RefAttributes<AvatarPrimitive.ImageRef>) {
  return (
    <AvatarPrimitive.Image
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.FallbackProps &
  React.RefAttributes<AvatarPrimitive.FallbackRef>) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "flex size-full flex-row items-center justify-center rounded-full bg-muted",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback, AvatarImage };
