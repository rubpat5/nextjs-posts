import { z } from "zod";

export const postSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  title: z.string(),
  body: z.string(),
});
export type Post = z.infer<typeof postSchema>;

export const commentSchema = z.object({
  id: z.number().int().positive(),
  postId: z.coerce.number().int().positive(),
  name: z.string(),
  email: z.string(),
  body: z.string(),
});
export type Comment = z.infer<typeof commentSchema>;

export const commentInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be at most 80 characters."),
  email: z.email("Enter a valid email address.").trim().max(254),
  body: z
    .string()
    .trim()
    .min(5, "Comment must be at least 5 characters.")
    .max(1000, "Comment must be at most 1000 characters."),
});
export type CommentInput = z.infer<typeof commentInputSchema>;
export type CommentField = keyof CommentInput;

export type CommentFieldErrors = Partial<Record<CommentField, string>>;

export function toFieldErrors(
  error: z.ZodError<CommentInput>,
): CommentFieldErrors {
  const { fieldErrors } = z.flattenError(error);
  return {
    name: fieldErrors.name?.[0],
    email: fieldErrors.email?.[0],
    body: fieldErrors.body?.[0],
  };
}
