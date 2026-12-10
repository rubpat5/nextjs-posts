"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CommentField, CommentFieldErrors } from "@/lib/schemas";

export type CommentFormState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      message?: string;
      fieldErrors?: CommentFieldErrors;
      values: Record<CommentField, string>;
    };

const FIELD_ORDER: CommentField[] = ["name", "email", "body"];

interface CommentFormProps {
  state: CommentFormState;
  action: (formData: FormData) => void;
  pending: boolean;
}

export function CommentForm({ state, action, pending }: CommentFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status !== "error" || !state.fieldErrors) return;
    const first = FIELD_ORDER.find((field) => state.fieldErrors?.[field]);
    if (first)
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  const fieldProps = (field: CommentField) => ({
    id: `${id}-${field}`,
    name: field,
    defaultValue: values?.[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
    disabled: pending,
  });

  const fieldError = (field: CommentField) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className="text-sm text-destructive">
        {errors[field]}
      </p>
    );

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-name`}>Name</Label>
          <Input
            {...fieldProps("name")}
            autoComplete="name"
            maxLength={80}
            required
          />
          {fieldError("name")}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
          {fieldError("email")}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-body`}>Comment</Label>
        <Textarea {...fieldProps("body")} rows={4} maxLength={1000} required />
        {fieldError("body")}
      </div>

      {state.status === "error" && state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {pending ? "Sending…" : "Post comment"}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {state.status === "success" && !pending && "Comment posted."}
        </p>
      </div>
    </form>
  );
}
