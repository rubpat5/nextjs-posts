import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { getPost, getPostsPage } from "@/lib/api/posts";
import { routes } from "@/lib/routes";
import type { Post } from "@/lib/schemas";
import { capitalize } from "@/lib/text";
import { cn } from "@/lib/utils";

export async function PostNeighbors({ postId }: { postId: number }) {
  const { total } = await getPostsPage(1);
  const [previous, next] = await Promise.all([
    postId > 1 ? getPost(postId - 1) : null,
    postId < total ? getPost(postId + 1) : null,
  ]);

  if (!previous && !next) return null;

  return (
    <nav aria-label="More posts" className="grid gap-4 sm:grid-cols-2">
      {previous ? <Neighbor post={previous} direction="previous" /> : <span />}
      {next && <Neighbor post={next} direction="next" />}
    </nav>
  );
}

function Neighbor({
  post,
  direction,
}: {
  post: Post;
  direction: "previous" | "next";
}) {
  const isNext = direction === "next";

  return (
    <Link
      href={routes.post(post.id)}
      className={cn(
        "group flex flex-col gap-1 rounded-xl p-4 ring-1 ring-foreground/10 transition outline-none hover:bg-card hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring",
        isNext && "sm:items-end sm:text-right",
      )}
    >
      <span className="flex items-center gap-1 text-sm text-muted-foreground">
        {!isNext && <ArrowLeft className="size-4" aria-hidden />}
        {isNext ? "Next post" : "Previous post"}
        {isNext && <ArrowRight className="size-4" aria-hidden />}
      </span>
      <span className="line-clamp-2 font-medium text-balance group-hover:text-primary">
        {capitalize(post.title)}
      </span>
    </Link>
  );
}
