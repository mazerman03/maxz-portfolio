import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import { normalizeText, postMatches } from "../blog/format";
import { usePosts } from "../blog/usePosts";
import BlogNotice from "../components/blog/BlogNotice";
import { FeaturedPost, FeaturedPostSkeleton, PostCard, PostCardSkeleton } from "../components/blog/PostCard";
import { SearchIcon } from "../components/Icons";
import Reveal from "../components/ui/Reveal";
import { blogPage, profile } from "../constants";
import usePageMeta from "../hooks/usePageMeta";
import { useLocation, useNavigate } from "../router/hooks";
import { styles } from "../styles";

// Cards opened from this page remember it, so the post's "All posts" link can go Back
// (keeping the filters and scroll position) instead of starting over.
const LIST_STATE = { fromList: true };

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const TagFilter = ({ active, onClick, label, count }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200 ${
      active
        ? "border-accent bg-accent font-medium text-primary"
        : "border-line bg-elevated text-secondary hover:border-accent/50 hover:text-white"
    }`}
  >
    {label}
    <span className={`font-mono text-xs ${active ? "text-primary/70" : "text-muted"}`}>{count}</span>
  </button>
);

const LoadingPosts = () => (
  <div className="mt-12" aria-busy="true">
    <p role="status" className="sr-only">
      Loading posts…
    </p>
    <FeaturedPostSkeleton />
    <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((key) => (
        <PostCardSkeleton key={key} />
      ))}
    </ul>
  </div>
);

const BlogIndex = ({ tagFromPath }) => {
  usePageMeta({ title: `Blog | ${profile.name}`, description: blogPage.lead });
  const { status, posts, retry } = usePosts();
  const { search } = useLocation();
  const navigate = useNavigate();
  const filtersRef = useRef(null);

  const params = useMemo(() => new URLSearchParams(search), [search]);
  const activeTag = params.get("tag") || "";
  const sort = params.get("sort") === "oldest" ? "oldest" : "newest";
  const [query, setQuery] = useState(() => params.get("q") || "");
  const deferredQuery = useDeferredValue(query);

  // Filters live in the address (?tag=, ?q=, ?sort=) so a filtered view can be shared or bookmarked.
  const setParams = useCallback(
    (changes) => {
      const next = new URLSearchParams(window.location.search);
      Object.entries(changes).forEach(([name, value]) => (value ? next.set(name, value) : next.delete(name)));
      const queryString = next.toString();
      const target = `/blog${queryString ? `?${queryString}` : ""}`;
      if (target !== window.location.pathname + window.location.search) {
        navigate(target, { replace: true, scroll: false });
      }
    },
    [navigate],
  );

  // Ghost-style tag addresses (/blog/tag/<slug>) open the blog filtered by that tag.
  useEffect(() => {
    if (tagFromPath) navigate(`/blog?tag=${encodeURIComponent(tagFromPath)}`, { replace: true, scroll: false });
  }, [tagFromPath, navigate]);

  // Copy the search box into the address once typing pauses.
  useEffect(() => {
    const timer = setTimeout(() => setParams({ q: query.trim() }), 350);
    return () => clearTimeout(timer);
  }, [query, setParams]);

  const tags = useMemo(() => {
    const counts = new Map();
    posts.forEach((post) =>
      post.tags.forEach((tag) => {
        const entry = counts.get(tag.slug) ?? { ...tag, count: 0 };
        entry.count += 1;
        counts.set(tag.slug, entry);
      }),
    );
    return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [posts]);

  const words = useMemo(() => normalizeText(deferredQuery).split(/\s+/).filter(Boolean), [deferredQuery]);
  const filtering = Boolean(activeTag || words.length);

  const results = useMemo(() => {
    const matched = posts.filter(
      (post) =>
        (!activeTag || post.tags.some((tag) => tag.slug === activeTag)) && (!words.length || postMatches(post, words)),
    );
    return sort === "oldest" ? matched.reverse() : matched;
  }, [posts, activeTag, words, sort]);

  // Unfiltered, the post marked "Feature this post" in Ghost (or the newest) gets the large card.
  const featured = !filtering && sort === "newest" ? (posts.find((post) => post.featured) ?? posts[0] ?? null) : null;
  const grid = featured ? results.filter((post) => post !== featured) : results;

  const selectTag = useCallback(
    (slug) => {
      setParams({ tag: slug });
      // Picked from a card further down: bring the filters back into view.
      const filters = filtersRef.current;
      if (filters && filters.getBoundingClientRect().top < 0) filters.scrollIntoView({ block: "start" });
    },
    [setParams],
  );

  const clearFilters = () => {
    setQuery("");
    setParams({ tag: "", q: "" });
  };

  const activeTagName = tags.find((tag) => tag.slug === activeTag)?.name ?? activeTag;
  const typed = deferredQuery.trim();
  const noMatchText = [
    activeTag ? `No posts tagged “${activeTagName}”` : "No posts",
    typed ? ` match “${typed}”` : "",
    ". Try a different search or tag.",
  ].join("");

  let content;
  if (status === "unconfigured") {
    content = import.meta.env.DEV ? (
      <BlogNotice title="Connect the blog to Ghost">
        Add <code className="font-mono text-white-100">VITE_GHOST_URL</code> and{" "}
        <code className="font-mono text-white-100">VITE_GHOST_CONTENT_API_KEY</code> to{" "}
        <code className="font-mono text-white-100">.env.local</code>, then restart the dev server. The full setup is
        in <code className="font-mono text-white-100">cms/README.md</code>.
      </BlogNotice>
    ) : (
      <BlogNotice title="First posts coming soon">I&apos;m writing them now. Check back in a bit.</BlogNotice>
    );
  } else if (status === "loading") {
    content = <LoadingPosts />;
  } else if (status === "error") {
    content = (
      <BlogNotice
        tone="error"
        title="Couldn't load posts"
        action={
          <button type="button" onClick={retry} className="btn-primary">
            Try again
          </button>
        }
      >
        The blog server didn&apos;t answer. It&apos;s probably a blip, so try again in a moment.
      </BlogNotice>
    );
  } else if (!posts.length) {
    content = <BlogNotice title="No posts yet">The first one is on its way.</BlogNotice>;
  } else {
    content = (
      <>
        <div ref={filtersRef} className="mt-10 scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search posts</span>
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search posts"
                autoComplete="off"
                spellCheck={false}
                className="field pl-11"
              />
            </label>
            <div
              role="group"
              aria-label="Sort posts"
              className="inline-flex shrink-0 self-start rounded-lg border border-line bg-elevated p-1 sm:self-auto"
            >
              {SORTS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={sort === option.value}
                  onClick={() => setParams({ sort: option.value === "oldest" ? "oldest" : "" })}
                  className={`rounded-md px-3.5 py-2 text-sm transition-colors duration-200 ${
                    sort === option.value ? "bg-surface text-white ring-1 ring-line-strong" : "text-muted hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {tags.length ? (
            <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
              <TagFilter active={!activeTag} onClick={() => setParams({ tag: "" })} label="All" count={posts.length} />
              {tags.map((tag) => (
                <TagFilter
                  key={tag.slug}
                  active={activeTag === tag.slug}
                  onClick={() => setParams({ tag: activeTag === tag.slug ? "" : tag.slug })}
                  label={tag.name}
                  count={tag.count}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex min-h-6 flex-wrap items-center justify-between gap-3">
          <p role="status" className="font-mono text-xs text-muted">
            {filtering ? `Showing ${results.length} of ${plural(posts.length, "post")}` : plural(posts.length, "post")}
          </p>
          {filtering ? (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-md text-sm text-accent-bright underline-offset-4 hover:underline"
            >
              Clear filters
            </button>
          ) : null}
        </div>

        {featured ? (
          <div className="mt-4">
            <FeaturedPost post={featured} onTagSelect={selectTag} activeTag={activeTag} linkState={LIST_STATE} />
          </div>
        ) : null}

        {grid.length ? (
          <>
            <h2 className="sr-only">{featured ? "More posts" : "Posts"}</h2>
            <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${featured ? "mt-6" : "mt-4"}`}>
              {grid.map((post, index) => (
                <PostCard
                  key={post.id}
                  post={post}
                  index={index}
                  onTagSelect={selectTag}
                  activeTag={activeTag}
                  linkState={LIST_STATE}
                />
              ))}
            </ul>
          </>
        ) : null}

        {!results.length ? (
          <BlogNotice
            title="Nothing found"
            action={
              <button type="button" onClick={clearFilters} className="btn-outline">
                Clear filters
              </button>
            }
          >
            {noMatchText}
          </BlogNotice>
        ) : null}
      </>
    );
  }

  return (
    <section className="relative isolate pb-24 pt-28 sm:pb-28 sm:pt-36">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px]" />
      <div className="container-page">
        <Reveal>
          <p className={styles.sectionLabel}>
            <span aria-hidden="true" className="text-muted">
              ~/
            </span>
            blog
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
            {blogPage.title}
          </h1>
          <p className={styles.sectionSubText}>{blogPage.lead}</p>
        </Reveal>
        {content}
      </div>
    </section>
  );
};

export default BlogIndex;
