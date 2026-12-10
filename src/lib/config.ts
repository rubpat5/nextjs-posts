export const API_BASE_URL = (
  process.env.API_BASE_URL || "https://jsonplaceholder.typicode.com"
).replace(/\/+$/, "");

export const API_TIMEOUT_MS = 10_000;

export const POSTS_PER_PAGE = 12;

export const SITE_NAME = "Placeholder Posts";
export const SITE_DESCRIPTION =
  "A small blog front end built with the Next.js App Router on top of JSONPlaceholder.";
