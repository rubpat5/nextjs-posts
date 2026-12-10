"use server";

import { z } from "zod";

import { createComment } from "@/lib/api/comments";
import { getPost } from "@/lib/api/posts";
import {
  commentInputSchema,
  toFieldErrors,
  type Comment,
  type CommentFieldErrors,
} from "@/lib/schemas";

export type CreateCommentResult =
  | { ok: true; comment: Comment }
  | { ok: false; message?: string; fieldErrors?: CommentFieldErrors };

const postIdSchema = z.number().int().positive();

export async function createCommentAction(
  postId: number,
  input: unknown,
): Promise<CreateCommentResult> {
  const id = postIdSchema.safeParse(postId);
  if (!id.success) {
    return { ok: false, message: "This post does not exist." };
  }

  const parsed = commentInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    if (!(await getPost(id.data))) {
      return { ok: false, message: "This post does not exist." };
    }

    const comment = await createComment(id.data, parsed.data);
    return { ok: true, comment };
  } catch (error) {
    console.error("Failed to create comment", error);
    return {
      ok: false,
      message: "The comment could not be sent. Please try again.",
    };
  }
}
