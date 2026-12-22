import { useMemo } from "react";

import { usePost, usePosts } from "../blog/usePosts";
import BlogNotice from "../components/blog/BlogNotice";
import CopyLinkButton from "../components/blog/CopyLinkButton";
import PostBanner from "../components/blog/PostBanner";
import { PostCard, PostMeta } from "../components/blog/PostCard";
import PostContent from "../components/blog/PostContent";
import ReadingProgress from "../components/blog/ReadingProgress";
import { ArrowLeftIcon } from "../components/Icons";
import { profile } from "../constants";
import usePageMeta from "../hooks/usePageMeta";
import Link from "../router/Link";
import { useLocation } from "../router/hooks";

const BackLink = () => {
  const { state } = useLocation();

  // Opened from the blog page: go Back, so its filters and scroll position are still there.
  const handleClick = (event) => {
    const plainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (state?.fromList && plainClick) {
      event.preventDefault();
      window.history.back();
    }
  };

  return (
    <Link
      to="/blog"
      onClick={handleClick}
      className="group inline-flex items-center gap-2 rounded-md font-mono text-sm text-muted transition-colors duration-200 hover:text-accent-bright"
    >
      <ArrowLeftIcon className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
      All posts
    </Link>
  );
};

const LoadError = ({ retry }) => (
  <BlogNotice
    tone="error"
    title="Couldn't load this post"
    action={
      <button type="button" onClick={retry} className="btn-primary">
        Try again
      </button>
    }
  >
    The blog server didn&apos;t answer. It&apos;s probably a blip, so try again in a moment.
  </BlogNotice>
);

const Bar = ({ className }) => <div className={`animate-pulse rounded bg-elevated ${className}`} />;

const ContentSkeleton = () => (
  <div aria-hidden="true" className="space-y-4">
    {["w-full", "w-11/12", "w-4/5", "w-full", "w-2/3"].map((width, index) => (
      <Bar key={index} className={`h-4 ${width}`} />
    ))}
  </div>
);

const PageShell = ({ children }) => (
  <section className="pb-24 pt-28 sm:pt-32">
    <div className="container-page">
      <div className="mx-auto max-w-3xl">{children}</div>
    </div>
  </section>
);

const BlogPost = ({ slug }) => {
  const { status, post, retry } = usePost(slug);
  const { posts } = usePosts();
  usePageMeta(
    post ? { title: `${post.title} | ${profile.name}`, description: post.excerpt } : { title: `Blog | ${profile.name}` },
  );

  // "Keep reading": posts sharing the most tags with this one, newest first.
  const related = useMemo(() => {
    if (!post) return [];
    const tagSlugs = new Set(post.tags.map((tag) => tag.slug));
    return posts
      .filter((other) => other.slug !== post.slug)
      .map((other, order) => ({ other, order, shared: other.tags.filter((tag) => tagSlugs.has(tag.slug)).length }))
      .sort((a, b) => b.shared - a.shared || a.order - b.order)
      .slice(0, 3)
      .map(({ other }) => other);
  }, [posts, post]);

  if (status === "unconfigured" || status === "notfound") {
    const notFound = status === "notfound";
    return (
      <PageShell>
        <BackLink />
        <BlogNotice
          title={notFound ? "Post not found" : "The blog isn't connected yet"}
          action={
            <Link to="/blog" className="btn-primary">
              See all posts
            </Link>
          }
        >
          {notFound ? "It may have been unpublished, or the link has a typo." : "Posts will show up here once it is."}
        </BlogNotice>
      </PageShell>
    );
  }

  if (!post) {
    return (
      <PageShell>
        <BackLink />
        {status === "error" ? (
          <LoadError retry={retry} />
        ) : (
          <div aria-busy="true" className="mt-8 space-y-5">
            <p role="status" className="sr-only">
              Loading post…
            </p>
            <Bar className="h-6 w-28" />
            <Bar className="h-10 w-11/12" />
            <Bar className="h-10 w-2/3" />
            <Bar className="mt-10 aspect-[16/9] w-full rounded-2xl sm:aspect-[2/1]" />
          </div>
        )}
      </PageShell>
    );
  }

  return (
    <article className="pb-24 pt-28 sm:pb-28 sm:pt-32">
      <ReadingProgress />
      <div className="container-page">
        <header className="mx-auto max-w-3xl">
          <BackLink />
          {post.tags.length ? (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
              {post.tags.map((tag) => (
                <li key={tag.slug}>
                  <Link
                    to={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                    className="chip-accent transition-colors duration-200 hover:border-accent/60 hover:bg-accent/20"
                  >
                    {tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <h1
            className={`${post.tags.length ? "mt-5" : "mt-8"} text-balance text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl`}
          >
            {post.title}
          </h1>
          {post.customExcerpt ? (
            <p className="mt-5 text-lg leading-relaxed text-secondary sm:text-xl">{post.customExcerpt}</p>
          ) : null}
          <PostMeta post={post} className="mt-6" />
        </header>

        {post.banner ? (
          <figure className="mx-auto mt-10 max-w-5xl sm:mt-12">
            <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-surface sm:aspect-[2/1]">
              <PostBanner src={post.banner} alt={post.bannerAlt} sizes="(min-width: 1088px) 1024px, 100vw" priority />
            </div>
            {post.bannerCaption ? (
              // Ghost captions are HTML (they may contain a credit link).
              <figcaption
                className="mt-3 text-center text-sm text-muted [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-accent-bright"
                dangerouslySetInnerHTML={{ __html: post.bannerCaption }}
              />
            ) : null}
          </figure>
        ) : null}

        <div className={`mx-auto max-w-3xl ${post.banner ? "mt-10 sm:mt-14" : "mt-10 border-t border-line pt-10"}`}>
          {post.html != null ? (
            <PostContent html={post.html} />
          ) : status === "error" ? (
            <LoadError retry={retry} />
          ) : (
            <ContentSkeleton />
          )}
        </div>

        <footer className="mx-auto mt-16 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <BackLink />
          <CopyLinkButton />
        </footer>

        {related.length ? (
          <section aria-labelledby="keep-reading" className="mt-20 sm:mt-24">
            <h2 id="keep-reading" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Keep reading
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <PostCard key={item.id} post={item} index={index} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
};

export default BlogPost;
