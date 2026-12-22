import { useEffect, useMemo, useRef } from "react";

import { GHOST_URL } from "../../blog/config";
import { useNavigate } from "../../router/hooks";

const ghostOrigin = (() => {
  try {
    return GHOST_URL ? new URL(GHOST_URL).origin : null;
  } catch {
    return null;
  }
})();

/**
 * Links Ghost writes to its own pages (write.mzermeno.com/<slug>/, /tag/<slug>/) are rewritten to
 * the portfolio's blog. Returns null for any other link.
 */
const toBlogPath = (href) => {
  if (!ghostOrigin || !href) return null;
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== ghostOrigin) return null;
  const path = url.pathname.replace(/\/+$/, "");
  if (!path) return "/blog";
  const tag = path.match(/^\/tag\/([^/]+)$/);
  if (tag) return `/blog?tag=${tag[1]}`;
  const post = path.match(/^\/([^/]+)$/);
  if (post && !["ghost", "content", "members", "rss", "p"].includes(post[1])) return `/blog/${post[1]}${url.hash}`;
  return null;
};

// Iframes (YouTube and other embeds) only load once they are scrolled near.
const prepare = (html) => html.replace(/<iframe(?![^>]*\sloading=)/gi, '<iframe loading="lazy"');

/**
 * A post body as rendered by Ghost. Text is styled by `prose`; Ghost's cards (images, galleries,
 * embeds, bookmarks, callouts, toggles...) by the `.post-content` rules in index.css. Ghost themes
 * ship a little JavaScript for some cards; the equivalent is done here.
 */
const PostContent = ({ html }) => {
  const ref = useRef(null);
  const navigate = useNavigate();
  const markup = useMemo(() => ({ __html: prepare(html) }), [html]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    root.querySelectorAll("a[href]").forEach((anchor) => {
      const local = toBlogPath(anchor.getAttribute("href"));
      if (local) anchor.setAttribute("href", local);
    });

    // Gallery rows: each image's share of the row follows its aspect ratio, so heights line up.
    root.querySelectorAll(".kg-gallery-image img").forEach((image) => {
      const width = Number(image.getAttribute("width"));
      const height = Number(image.getAttribute("height"));
      const cell = image.closest(".kg-gallery-image");
      if (cell && width > 0 && height > 0) cell.style.flex = `${width / height} 1 0%`;
    });

    // Uploaded video and audio: use the browser's own player instead of Ghost's themed controls.
    root.querySelectorAll(".kg-video-card video, .kg-audio-card audio").forEach((media) => {
      media.controls = true;
    });

    root.querySelectorAll(".kg-toggle-card").forEach((card) => {
      const open = card.getAttribute("data-kg-toggle-state") === "open";
      card.querySelector(".kg-toggle-card-icon")?.setAttribute("aria-expanded", String(open));
    });
  }, [markup]);

  const handleClick = (event) => {
    const toggle = event.target.closest?.(".kg-toggle-heading");
    if (toggle) {
      const card = toggle.closest(".kg-toggle-card");
      const open = card?.getAttribute("data-kg-toggle-state") === "open";
      card?.setAttribute("data-kg-toggle-state", open ? "close" : "open");
      toggle.querySelector(".kg-toggle-card-icon")?.setAttribute("aria-expanded", String(!open));
      return;
    }

    const anchor = event.target.closest?.("a[href]");
    if (!anchor || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (anchor.target && anchor.target !== "_self") return;
    const href = anchor.getAttribute("href");
    if (href.startsWith("/") && !href.startsWith("//")) {
      event.preventDefault();
      navigate(href);
    }
  };

  // The HTML is first-party: it comes from the site's own Ghost. Clicks are delegated so links and
  // toggles inside it work without per-element listeners.
  return (
    <div
      ref={ref}
      onClick={handleClick}
      className="post-content prose prose-site max-w-none sm:prose-lg"
      dangerouslySetInnerHTML={markup}
    />
  );
};

export default PostContent;
