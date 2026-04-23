import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  verified?: boolean | null;
  /** Show a small "Verified" label next to the icon */
  showLabel?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const SIZE = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

/**
 * Green verification checkmark shown next to a verified user's name.
 * Renders nothing when `verified` is false / null.
 */
export function VerifiedBadge({ verified, showLabel = false, className, size = "md" }: Props) {
  if (!verified) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 align-middle text-primary",
        showLabel && "rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold",
        className,
      )}
      title="Verified user"
      aria-label="Verified"
    >
      <BadgeCheck className={cn(SIZE[size], "shrink-0 fill-primary/15")} />
      {showLabel && <span>Verified</span>}
    </span>
  );
}
