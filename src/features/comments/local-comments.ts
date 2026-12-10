"use client";

import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

const localCommentSchema = z.object({
  uid: z.string(),
  name: z.string(),
  email: z.string(),
  body: z.string(),
  createdAt: z.string(),
});
export type LocalComment = z.infer<typeof localCommentSchema>;

const CHANGE_EVENT = "nextjs-posts:local-comments";
const storageKey = (postId: number) => `nextjs-posts:comments:${postId}`;

const memoryFallback = new Map<string, string>();

function readRaw(postId: number): string | null {
  const key = storageKey(postId);
  try {
    return window.localStorage.getItem(key) ?? memoryFallback.get(key) ?? null;
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function writeRaw(postId: number, comments: LocalComment[]) {
  const key = storageKey(postId);
  const value = JSON.stringify(comments);
  try {
    window.localStorage.setItem(key, value);
    memoryFallback.delete(key);
  } catch {
    memoryFallback.set(key, value);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function parse(raw: string | null): LocalComment[] {
  if (!raw) return [];
  try {
    const result = z.array(localCommentSchema).safeParse(JSON.parse(raw));
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useLocalComments(postId: number): LocalComment[] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(postId),
    () => null,
  );
  return useMemo(() => parse(raw), [raw]);
}

export function addLocalComment(postId: number, comment: LocalComment) {
  writeRaw(postId, [...parse(readRaw(postId)), comment]);
}

export function removeLocalComment(postId: number, uid: string) {
  writeRaw(
    postId,
    parse(readRaw(postId)).filter((comment) => comment.uid !== uid),
  );
}

export function createCommentUid(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
