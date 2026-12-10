const PUBLIC_POST_PATH = /^\/post-([1-9]\d*)(-comments)?$/;

export const INTERNAL_POSTS_PREFIX = "/posts";

export const routes = {
  home: (page = 1) => (page > 1 ? `/?page=${page}` : "/"),
  post: (id: number) => `/post-${id}`,
  postComments: (id: number) => `/post-${id}-comments`,
} as const;

export function resolvePublicPath(pathname: string): string | null {
  const match = PUBLIC_POST_PATH.exec(pathname);
  if (!match) return null;

  const [, id, comments] = match;
  return `${INTERNAL_POSTS_PREFIX}/${id}${comments ? "/comments" : ""}`;
}

export function isInternalPath(pathname: string): boolean {
  return (
    pathname === INTERNAL_POSTS_PREFIX ||
    pathname.startsWith(`${INTERNAL_POSTS_PREFIX}/`)
  );
}

export function parsePostId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
