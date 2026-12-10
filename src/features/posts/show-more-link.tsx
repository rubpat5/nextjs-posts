"use client";

import { Loader2 } from "lucide-react";
import Link, { useLinkStatus } from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ShowMoreLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      scroll={false}
      prefetch
      className={cn(buttonVariants({ variant: "outline", size: "lg" }), "px-6")}
    >
      Show more
      <PendingIndicator />
    </Link>
  );
}

function PendingIndicator() {
  const { pending } = useLinkStatus();

  return (
    <Loader2
      aria-hidden
      className={cn(
        "size-4 transition-opacity",
        pending ? "animate-spin opacity-100" : "w-0 opacity-0",
      )}
    />
  );
}
