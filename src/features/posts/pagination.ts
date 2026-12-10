import { getPostsPage } from "@/lib/api/posts";
import { POSTS_PER_PAGE } from "@/lib/config";

type SearchParams = Record<string, string | string[] | undefined>;

export interface FeedState {
  page: number;
  totalPages: number;
  shown: number;
  total: number;
}

export async function getFeedState(
  searchParams: Promise<SearchParams>,
): Promise<FeedState> {
  const [{ page: raw }, { total, totalPages }] = await Promise.all([
    searchParams,
    getPostsPage(1),
  ]);

  const requested = Number(Array.isArray(raw) ? raw[0] : raw);
  const page = Number.isInteger(requested)
    ? Math.min(Math.max(requested, 1), totalPages)
    : 1;

  return {
    page,
    totalPages,
    total,
    shown: Math.min(page * POSTS_PER_PAGE, total),
  };
}
