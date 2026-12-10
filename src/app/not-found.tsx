import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/container";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Container className="flex flex-col items-start gap-4 py-12">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="max-w-prose text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href={routes.home()} className={buttonVariants({ size: "lg" })}>
        Back to all posts
      </Link>
    </Container>
  );
}
