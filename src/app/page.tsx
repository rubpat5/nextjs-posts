import { Suspense } from "react";

import { Container } from "@/components/container";
import { Skeleton } from "@/components/ui/skeleton";
import { FeedFooter, MorePostItems } from "@/features/posts/more-posts";
import { getFeedState } from "@/features/posts/pagination";
import { PostItems } from "@/features/posts/post-items";
import { SITE_DESCRIPTION } from "@/lib/config";

export default function HomePage({ searchParams }: PageProps<"/">) {
  const state = getFeedState(searchParams);

  return (
    <Container className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium text-primary">The blog</p>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Latest posts
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          {SITE_DESCRIPTION}
        </p>
      </header>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <PostItems page={1} />
        <Suspense fallback={null}>
          <MorePostItems state={state} />
        </Suspense>
      </ul>

      <Suspense fallback={<FeedFooterSkeleton />}>
        <FeedFooter state={state} />
      </Suspense>
    </Container>
  );
}

function FeedFooterSkeleton() {
  return (
    <div className="flex flex-col items-center gap-4" aria-hidden>
      <Skeleton className="h-1 w-full max-w-xs" />
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-9 w-32" />
    </div>
  );
}
