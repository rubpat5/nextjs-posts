"use client";

import { useActionState, useId, useOptimistic } from "react";

import { Button } from "@/components/ui/button";
import { commentInputSchema, toFieldErrors, type Comment } from "@/lib/schemas";

import { createCommentAction, type CreateCommentResult } from "./actions";
import { CommentCard } from "./comment-card";
import { CommentForm, type CommentFormState } from "./comment-form";
import {
  addLocalComment,
  createCommentUid,
  removeLocalComment,
  useLocalComments,
  type LocalComment,
} from "./local-comments";

type OptimisticComment = LocalComment & { pending?: boolean };

interface CommentsSectionProps {
  postId: number;
  comments: Comment[];
}

export function CommentsSection({ postId, comments }: CommentsSectionProps) {
  const id = useId();
  const localComments = useLocalComments(postId);
  const [optimisticComments, addOptimisticComment] = useOptimistic<
    OptimisticComment[],
    LocalComment
  >(localComments, (current, comment) =>
    current.some(({ uid }) => uid === comment.uid)
      ? current
      : [...current, { ...comment, pending: true }],
  );

  const [state, submit, isSubmitting] = useActionState<
    CommentFormState,
    FormData
  >(
    async (_previous, formData) => {
      const values = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        body: String(formData.get("body") ?? ""),
      };

      const parsed = commentInputSchema.safeParse(values);
      if (!parsed.success) {
        return {
          status: "error",
          fieldErrors: toFieldErrors(parsed.error),
          values,
        };
      }

      const draft: LocalComment = {
        ...parsed.data,
        uid: createCommentUid(),
        createdAt: new Date().toISOString(),
      };
      addOptimisticComment(draft);

      const result = await createCommentAction(postId, parsed.data).catch(
        (): CreateCommentResult => ({
          ok: false,
          message: "Network error. Please try again.",
        }),
      );
      if (!result.ok) {
        return {
          status: "error",
          message: result.message,
          fieldErrors: result.fieldErrors,
          values,
        };
      }

      const { name, email, body } = result.comment;
      addLocalComment(postId, { ...draft, name, email, body });
      return { status: "success" };
    },
    { status: "idle" },
  );

  const total = comments.length + optimisticComments.length;

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby={`${id}-list`} className="flex flex-col gap-4">
        <h2
          id={`${id}-list`}
          className="font-heading text-xl font-semibold tracking-tight"
        >
          {total} {total === 1 ? "comment" : "comments"}
        </h2>

        {total === 0 ? (
          <p className="text-muted-foreground">
            No comments yet. Be the first to write one.
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {comments.map(({ id, name, email, body }) => (
              <li key={id}>
                <CommentCard name={name} email={email} body={body} />
              </li>
            ))}
            {optimisticComments.map(({ uid, name, email, body, pending }) => (
              <li key={uid}>
                <CommentCard
                  name={name}
                  email={email}
                  body={body}
                  pending={pending}
                  own
                  actions={
                    !pending && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => removeLocalComment(postId, uid)}
                      >
                        Remove
                      </Button>
                    )
                  }
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section
        aria-labelledby={`${id}-form`}
        className="flex flex-col gap-5 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6"
      >
        <div className="flex flex-col gap-1">
          <h2
            id={`${id}-form`}
            className="font-heading text-xl font-semibold tracking-tight"
          >
            Leave a comment
          </h2>
          <p className="text-sm text-muted-foreground">
            The demo API accepts new comments but does not store them, so yours
            is kept in this browser.
          </p>
        </div>
        <CommentForm state={state} action={submit} pending={isSubmitting} />
      </section>
    </div>
  );
}
