import type { CSSProperties } from "react";

import { initials } from "@/lib/text";
import { cn } from "@/lib/utils";

function hueOf(seed: string): number {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 360;
}

interface AvatarProps {
  name: string;
  seed?: string;
  size?: "sm" | "md";
  className?: string;
}

export function Avatar({
  name,
  seed = name,
  size = "md",
  className,
}: AvatarProps) {
  const hue = hueOf(seed);
  const style: CSSProperties = {
    backgroundColor: `light-dark(oklch(0.93 0.05 ${hue}), oklch(0.34 0.07 ${hue}))`,
    color: `light-dark(oklch(0.42 0.13 ${hue}), oklch(0.88 0.08 ${hue}))`,
  };

  return (
    <span
      aria-hidden
      style={style}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-medium select-none",
        size === "sm" ? "size-6 text-[0.625rem]" : "size-9 text-xs",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
