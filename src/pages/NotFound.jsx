import { showBlogLink } from "../blog/config";
import { ArrowRightIcon } from "../components/Icons";
import usePageMeta from "../hooks/usePageMeta";
import Link from "../router/Link";
import { styles } from "../styles";

const NotFound = () => {
  usePageMeta({ title: "Page not found | Max Zermeno" });
  return (
    <section className="relative isolate flex min-h-[80svh] items-center pb-20 pt-28">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="container-page">
        <p className={styles.sectionLabel}>
          <span aria-hidden="true" className="text-muted">
            ~/
          </span>
          404
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Nothing here.</h1>
        <p className={styles.sectionSubText}>That page doesn&apos;t exist, or it moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn-primary">
            Go home
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          {showBlogLink ? (
            <Link to="/blog" className="btn-outline">
              Read the blog
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default NotFound;
