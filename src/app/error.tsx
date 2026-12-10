"use client";

import { useEffect } from "react";

import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex flex-col items-start gap-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Something went wrong
      </h1>
      <p className="max-w-prose text-muted-foreground">
        The content could not be loaded. The data source may be temporarily
        unavailable.
      </p>
      <Button size="lg" onClick={() => retry()}>
        Try again
      </Button>
    </Container>
  );
}
