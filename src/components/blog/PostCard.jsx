import { formatDate, readingTimeLabel } from "../../blog/format";
import Link from "../../router/Link";
import { ArrowRightIcon } from "../Icons";
import Reveal from "../ui/Reveal";
import PostBanner from "./PostBanner";

const tagClass = (active) =>
  `chip relative z-10 transition-colors duration-200 ${
    active ? "border-accent/60 text-accent-bright" : "hover:border-accent/50 hover:text-accent-bright"
  }`;

// The title link covers the whole card (its ::after spans the card); tags sit above it so they stay clickable.
const stretchedLink =
  "after:absolute after:inset-0 after:z-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent";

export const PostMeta = ({ post, className = "" }) => (
  <p className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted ${className}`}>
    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
    <span aria-hidden="true" className="text-line-strong">
      /
    </span>
    <span>{readingTimeLabel(post.readingTime)}</span>
  </p>
);

/** Tag chips on a card: filter buttons on the blog page, links to the filtered blog elsewhere. */
const CardTags = ({ tags, onTagSelect, activeTag, className = "" }) => {
  if (!tags.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Tags">
      {tags.slice(0, 3).map((tag) => (
        <li key={tag.slug} className="relative z-10">
          {onTagSelect ? (
            <button
              type="button"
              onClick={() => onTagSelect(tag.slug)}
              aria-label={`Show posts tagged ${tag.name}`}
              className={tagClass(activeTag === tag.slug)}
            >
              {tag.name}
            </button>
          ) : (
            <Link to={`/blog?tag=${encodeURIComponent(tag.slug)}`} className={tagClass(false)}>
              {tag.name}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
};

export const PostCard = ({ post, index = 0, onTagSelect, activeTag, linkState }) => (
  <Reveal as="li" delay={(index % 3) * 0.06} className="h-full">
    <article className="group card card-hover relative flex h-full flex-col overflow-hidden">
      <div className="aspect-[16/9] overflow-hidden border-b border-line">
        <PostBanner
          src={post.banner}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <PostMeta post={post} />
        <h3 className="mt-3 text-lg font-semibold leading-snug text-white transition-colors duration-200 group-hover:text-accent-bright">
          <Link to={`/blog/${post.slug}`} state={linkState} className={stretchedLink}>
            {post.title}
          </Link>
        </h3>
        {post.excerpt ? (
          <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-secondary">{post.excerpt}</p>
        ) : null}
        <div className="mt-auto pt-5">
          <CardTags tags={post.tags} onTagSelect={onTagSelect} activeTag={activeTag} />
        </div>
      </div>
    </article>
  </Reveal>
);

/** The large card at the top of the blog: the post marked "Feature this post" in Ghost, or the newest. */
export const FeaturedPost = ({ post, onTagSelect, activeTag, linkState }) => (
  <Reveal>
    <article className="group card card-hover relative grid overflow-hidden lg:grid-cols-[1.35fr_1fr]">
      <div className="aspect-[16/9] overflow-hidden border-b border-line lg:aspect-auto lg:min-h-[360px] lg:border-b-0 lg:border-r">
        <PostBanner
          src={post.banner}
          sizes="(min-width: 1024px) 640px, 100vw"
          priority
          className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-col p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="chip-accent">{post.featured ? "Featured" : "Latest"}</span>
          <PostMeta post={post} />
        </div>
        <h2 className="mt-5 text-balance text-2xl font-semibold leading-tight tracking-tight text-white transition-colors duration-200 group-hover:text-accent-bright sm:text-3xl">
          <Link to={`/blog/${post.slug}`} state={linkState} className={stretchedLink}>
            {post.title}
          </Link>
        </h2>
        {post.excerpt ? (
          <p className="mt-4 line-clamp-4 text-base leading-relaxed text-secondary">{post.excerpt}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-7">
          <CardTags tags={post.tags} onTagSelect={onTagSelect} activeTag={activeTag} />
          <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-bright">
            Read post
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  </Reveal>
);

const Bar = ({ className }) => <div className={`animate-pulse rounded bg-elevated ${className}`} />;

export const PostCardSkeleton = () => (
  <li aria-hidden="true" className="card overflow-hidden">
    <div className="aspect-[16/9] animate-pulse bg-elevated" />
    <div className="space-y-3 p-6">
      <Bar className="h-3 w-32" />
      <Bar className="h-5 w-4/5" />
      <Bar className="h-4 w-full" />
      <Bar className="h-4 w-2/3" />
    </div>
  </li>
);

export const FeaturedPostSkeleton = () => (
  <div aria-hidden="true" className="card grid overflow-hidden lg:grid-cols-[1.35fr_1fr]">
    <div className="aspect-[16/9] animate-pulse bg-elevated lg:aspect-auto lg:min-h-[360px]" />
    <div className="space-y-4 p-6 sm:p-8 lg:p-10">
      <Bar className="h-5 w-40" />
      <Bar className="h-8 w-11/12" />
      <Bar className="h-8 w-3/5" />
      <Bar className="h-4 w-full" />
      <Bar className="h-4 w-4/5" />
    </div>
  </div>
);
