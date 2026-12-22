// Where the blog reads posts from: Ghost, the writing app at write.mzermeno.com (see cms/README.md).
// Both values are read at build time from .env.local. The Content API key can only read
// published posts, so it is meant to ship in the browser bundle.

const normalizeUrl = (value) => {
  const url = value.trim().replace(/\/+$/, "");
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

export const GHOST_URL = normalizeUrl(import.meta.env.VITE_GHOST_URL ?? "");
export const GHOST_CONTENT_KEY = (import.meta.env.VITE_GHOST_CONTENT_API_KEY ?? "").trim();

/** True when the site knows where to read posts from. */
export const blogConfigured = Boolean(GHOST_URL && GHOST_CONTENT_KEY);

/** The navbar shows the Blog button once the blog is connected (always during development). */
export const showBlogLink = blogConfigured || import.meta.env.DEV;
