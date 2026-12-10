import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { routes } from "@/lib/routes";
import type { Post } from "@/lib/schemas";
import { capitalize, excerpt } from "@/lib/text";

import { Author } from "./author";

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10 transition duration-200 focus-within:ring-2 focus-within:ring-ring hover:-translate-y-0.5 hover:shadow-lg hover:shadow-foreground/5 hover:ring-foreground/20 motion-reduce:transform-none">
      <div className="flex items-center justify-between">
        <Author userId={post.userId} />
        <span className="font-mono text-xs text-muted-foreground">
          #{String(post.id).padStart(3, "0")}
        </span>
      </div>

      <h2 className="line-clamp-2 font-heading text-base leading-snug font-semibold text-balance">
        <Link
          href={routes.post(post.id)}
          className="outline-none after:absolute after:inset-0"
        >
          {capitalize(post.title)}
        </Link>
      </h2>

      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {capitalize(excerpt(post.body))}
      </p>

      <span
        aria-hidden
        className="mt-auto flex items-center gap-1 pt-1 text-sm font-medium text-primary"
      >
        Read post
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none" />
      </span>
    </article>
  );
}
