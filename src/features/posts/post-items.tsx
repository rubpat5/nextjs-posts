import { getPostsPage } from "@/lib/api/posts";

import { PostCard } from "./post-card";

export async function PostItems({ page }: { page: number }) {
  const { posts } = await getPostsPage(page);

  return posts.map((post) => (
    <li key={post.id}>
      <PostCard post={post} />
    </li>
  ));
}
