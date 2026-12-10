import { routes } from "@/lib/routes";

import type { FeedState } from "./pagination";
import { PostItems } from "./post-items";
import { ShowMoreLink } from "./show-more-link";

type Props = { state: Promise<FeedState> };

export async function MorePostItems({ state }: Props) {
  const { page } = await state;

  return Array.from({ length: page - 1 }, (_, index) => (
    <PostItems key={index + 2} page={index + 2} />
  ));
}

export async function FeedFooter({ state }: Props) {
  const { page, totalPages, shown, total } = await state;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-xs flex-col items-center gap-2">
        <div
          role="progressbar"
          aria-label="Posts shown"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={shown}
          className="h-1 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${(shown / total) * 100}%` }}
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {shown} of {total} posts
        </p>
      </div>
      {page < totalPages ? (
        <ShowMoreLink href={routes.home(page + 1)} />
      ) : (
        <p className="text-sm text-muted-foreground">
          You have reached the end.
        </p>
      )}
    </div>
  );
}
