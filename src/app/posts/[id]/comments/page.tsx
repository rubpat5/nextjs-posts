import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BackLink } from "@/components/back-link";
import { Container } from "@/components/container";
import { CommentsSection } from "@/features/comments/comments-section";
import { loadPost } from "@/features/posts/load-post";
import { getComments } from "@/lib/api/comments";
import { getPostsPage } from "@/lib/api/posts";
import { routes } from "@/lib/routes";
import { capitalize } from "@/lib/text";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { posts } = await getPostsPage(1);
  return posts.map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/posts/[id]/comments">): Promise<Metadata> {
  const post = await loadPost(params);
  if (!post) return { title: "Post not found" };

  return {
    title: `Comments: ${capitalize(post.title)}`,
    description: `Discussion of the post "${capitalize(post.title)}".`,
    alternates: { canonical: routes.postComments(post.id) },
  };
}

export default async function PostCommentsPage({
  params,
}: PageProps<"/posts/[id]/comments">) {
  const post = await loadPost(params);
  if (!post) notFound();

  const comments = await getComments(post.id);

  return (
    <Container className="flex max-w-3xl flex-col gap-8">
      <BackLink href={routes.post(post.id)}>Back to the post</BackLink>

      <header className="flex flex-col gap-2">
        <p className="font-mono text-sm text-primary">
          Comments on post #{String(post.id).padStart(3, "0")}
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {capitalize(post.title)}
        </h1>
      </header>

      <CommentsSection postId={post.id} comments={comments} />
    </Container>
  );
}
