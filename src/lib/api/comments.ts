import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { commentSchema, type Comment, type CommentInput } from "@/lib/schemas";

import { apiFetch } from "./client";

export async function getComments(postId: number): Promise<Comment[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(`post-${postId}-comments`);

  const { data } = await apiFetch(
    `/posts/${postId}/comments`,
    z.array(commentSchema),
  );
  return data;
}

export async function createComment(
  postId: number,
  input: CommentInput,
): Promise<Comment> {
  const { data } = await apiFetch(`/posts/${postId}/comments`, commentSchema, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify(input),
  });
  return data;
}
