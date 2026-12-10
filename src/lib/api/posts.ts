import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { POSTS_PER_PAGE } from "@/lib/config";
import { postSchema, type Post } from "@/lib/schemas";

import { ApiError, apiFetch } from "./client";

export interface PostsPage {
  posts: Post[];
  total: number;
  totalPages: number;
}

export async function getPostsPage(page: number): Promise<PostsPage> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const { data: posts, headers } = await apiFetch(
    `/posts?_page=${page}&_limit=${POSTS_PER_PAGE}`,
    z.array(postSchema),
  );

  const headerTotal = Number(headers.get("x-total-count"));
  const total =
    Number.isInteger(headerTotal) && headerTotal > 0
      ? headerTotal
      : (page - 1) * POSTS_PER_PAGE + posts.length;

  return {
    posts,
    total,
    totalPages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)),
  };
}

export async function getPost(id: number): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post-${id}`);

  try {
    const { data } = await apiFetch(`/posts/${id}`, postSchema);
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
