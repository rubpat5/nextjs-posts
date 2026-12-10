import { getPost } from "@/lib/api/posts";
import { parsePostId } from "@/lib/routes";
import type { Post } from "@/lib/schemas";

export async function loadPost(
  params: Promise<{ id: string }>,
): Promise<Post | null> {
  const id = parsePostId((await params).id);
  return id === null ? null : getPost(id);
}
