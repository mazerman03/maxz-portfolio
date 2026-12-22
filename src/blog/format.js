import { GHOST_URL } from "./config";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export const formatDate = (iso) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
};

export const readingTimeLabel = (minutes) => `${Math.max(1, minutes || 0)} min read`;

/** Lowercase and strip accents, so "programacion" finds "Programación". */
export const normalizeText = (value) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const searchIndex = new WeakMap();

/** True when every word of the (normalized) query appears in the post's title, excerpt or tags. */
export const postMatches = (post, words) => {
  if (!searchIndex.has(post)) {
    searchIndex.set(post, normalizeText([post.title, post.excerpt, ...post.tags.map((tag) => tag.name)].join(" ")));
  }
  const text = searchIndex.get(post);
  return words.every((word) => text.includes(word));
};

const RESIZABLE = /\.(jpe?g|png|webp)$/i;
const WIDTHS = [600, 1000, 1600, 2000];

/**
 * Responsive srcset for an image uploaded to Ghost: Ghost resizes it and converts it to WebP on
 * request, which keeps banners light on the home server. Other images get no srcset.
 */
export const ghostSrcSet = (url) => {
  const base = `${GHOST_URL}/content/images/`;
  if (!url || !GHOST_URL || !url.startsWith(base)) return undefined;
  const path = url.slice(base.length);
  if (path.startsWith("size/") || !RESIZABLE.test(path)) return undefined;
  const format = /\.webp$/i.test(path) ? "" : "format/webp/";
  return WIDTHS.map((width) => `${base}size/w${width}/${format}${path} ${width}w`).join(", ");
};
