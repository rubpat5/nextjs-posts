import { MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { Container } from "@/components/container";
import { buttonVariants } from "@/components/ui/button";
import { Author } from "@/features/posts/author";
import { loadPost } from "@/features/posts/load-post";
import { PostNeighbors } from "@/features/posts/post-neighbors";
import { getComments } from "@/lib/api/comments";
import { getPostsPage } from "@/lib/api/posts";
import { routes } from "@/lib/routes";
import { capitalize, excerpt } from "@/lib/text";
import { cn } from "@/lib/utils";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { posts } = await getPostsPage(1);
  return posts.map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/posts/[id]">): Promise<Metadata> {
  const post = await loadPost(params);
  if (!post) return { title: "Post not found" };

  return {
    title: capitalize(post.title),
    description: excerpt(post.body, 155),
    alternates: { canonical: routes.post(post.id) },
  };
}

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const post = await loadPost(params);
  if (!post) notFound();

  const comments = await getComments(post.id);
  const commentsLabel = `${comments.length} ${comments.length === 1 ? "comment" : "comments"}`;

  return (
    <Container className="flex max-w-3xl flex-col gap-10">
      <BackLink href={routes.home()}>All posts</BackLink>

      <article className="flex flex-col gap-8">
        <header className="flex flex-col gap-5">
          <p className="font-mono text-sm text-primary">
            Post #{String(post.id).padStart(3, "0")}
          </p>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            {capitalize(post.title)}
          </h1>
          <div className="flex items-center gap-3 border-y py-3">
            <Author userId={post.userId} />
            <span aria-hidden className="text-muted-foreground">
              ·
            </span>
            <Link
              href={routes.postComments(post.id)}
              className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {commentsLabel}
            </Link>
          </div>
        </header>

        <p className="text-lg leading-8 text-pretty text-foreground/90">
          {capitalize(post.body.replace(/\s+/g, " ").trim())}
        </p>
      </article>

      <section className="flex flex-col items-start gap-4 rounded-xl bg-card p-6 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-lg font-semibold">
            Join the discussion
          </h2>
          <p className="text-sm text-muted-foreground">
            {comments.length > 0
              ? `Read ${commentsLabel} on this post or add your own.`
              : "No comments yet. Be the first to write one."}
          </p>
        </div>
        <Link
          href={routes.postComments(post.id)}
          className={cn(buttonVariants({ size: "lg" }), "px-4")}
        >
          <MessageSquare aria-hidden />
          View comments
        </Link>
      </section>

      <PostNeighbors postId={post.id} />
    </Container>
  );
}
