import Link from "next/link";

import { Container } from "@/components/container";
import { SITE_NAME } from "@/lib/config";
import { routes } from "@/lib/routes";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <Container className="flex h-14 items-center">
        <Link
          href={routes.home()}
          className="flex items-center gap-2 font-heading text-base font-semibold tracking-tight"
        >
          <span
            aria-hidden
            className="flex size-6 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
          >
            P
          </span>
          {SITE_NAME}
        </Link>
      </Container>
    </header>
  );
}
