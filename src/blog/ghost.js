import { GHOST_CONTENT_KEY, GHOST_URL } from "./config";

// Client for Ghost's Content API (read-only, published posts only).
// Results are cached for the session, so Back/Forward and revisits render instantly.

const PAGE_SIZE = 100; // Ghost returns at most 100 posts per request, even with limit=all.
const TIMEOUT_MS = 12000;
const STALE_AFTER_MS = 5 * 60 * 1000;
const LIST_FIELDS = [
  "id",
  "slug",
  "title",
  "feature_image",
  "feature_image_alt",
  "custom_excerpt",
  "excerpt",
  "published_at",
  "reading_time",
  "featured",
].join(",");

const request = async (path, params = {}) => {
  const url = new URL(`${GHOST_URL}/ghost/api/content/${path}`);
  url.searchParams.set("key", GHOST_CONTENT_KEY);
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, String(value)));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Ghost answered ${response.status} for ${path}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

// Ghost's "#hashtag" tags are internal (for organizing in the editor), so readers never see them.
const publicTags = (tags = []) =>
  tags.filter((tag) => tag.visibility !== "internal").map(({ slug, name }) => ({ slug, name }));

const toPost = (raw) => ({
  id: raw.id,
  slug: raw.slug,
  title: raw.title,
  excerpt: (raw.custom_excerpt || raw.excerpt || "").trim(),
  customExcerpt: (raw.custom_excerpt || "").trim(),
  banner: raw.feature_image || null,
  bannerAlt: raw.feature_image_alt || "",
  bannerCaption: raw.feature_image_caption || "",
  publishedAt: raw.published_at,
  readingTime: raw.reading_time || 0,
  featured: Boolean(raw.featured),
  tags: publicTags(raw.tags),
  html: typeof raw.html === "string" ? raw.html : null,
});

/* ----- All posts (list fields only, newest first) ----- */

const list = { posts: null, loadedAt: 0, pending: null };

const fetchAllPosts = async () => {
  const params = { limit: PAGE_SIZE, include: "tags", fields: LIST_FIELDS, order: "published_at desc" };
  const first = await request("posts/", { ...params, page: 1 });
  const pages = first?.meta?.pagination?.pages ?? 1;
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) => request("posts/", { ...params, page: index + 2 })),
  );
  const byId = new Map();
  [first, ...rest].forEach((data) => data?.posts?.forEach((raw) => byId.set(raw.id, toPost(raw))));
  return [...byId.values()];
};

export const peekPosts = () => list.posts;

export const postsAreFresh = () => list.posts !== null && Date.now() - list.loadedAt < STALE_AFTER_MS;

export const loadPosts = () => {
  if (!list.pending) {
    list.pending = fetchAllPosts()
      .then((posts) => {
        list.posts = posts;
        list.loadedAt = Date.now();
        return posts;
      })
      .finally(() => {
        list.pending = null;
      });
  }
  return list.pending;
};

/* ----- One full post (with its HTML) ----- */

const full = new Map(); // slug -> { post, loadedAt }
const pendingPosts = new Map(); // slug -> Promise

/** The full post if cached, otherwise its summary from the list (html: null), otherwise null. */
export const peekPost = (slug) => full.get(slug)?.post ?? list.posts?.find((post) => post.slug === slug) ?? null;

export const postIsFresh = (slug) => {
  const entry = full.get(slug);
  return Boolean(entry) && Date.now() - entry.loadedAt < STALE_AFTER_MS;
};

/** Resolves to the post, or null when no published post has that slug. */
export const loadPost = (slug) => {
  if (!pendingPosts.has(slug)) {
    const promise = request(`posts/slug/${encodeURIComponent(slug)}/`, { include: "tags" })
      .then((data) => {
        const raw = data?.posts?.[0];
        if (!raw) return null;
        const post = toPost(raw);
        full.set(slug, { post, loadedAt: Date.now() });
        return post;
      })
      .finally(() => pendingPosts.delete(slug));
    pendingPosts.set(slug, promise);
  }
  return pendingPosts.get(slug);
};
