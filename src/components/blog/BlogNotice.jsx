import { AlertIcon, FileTextIcon } from "../Icons";

/** Centered message card for the blog's empty, error and setup states. */
const BlogNotice = ({ tone = "info", title, children, action }) => (
  <div className="card mx-auto mt-12 flex max-w-xl flex-col items-center px-6 py-12 text-center sm:px-10">
    <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
      {tone === "error" ? <AlertIcon className="h-5 w-5" /> : <FileTextIcon className="h-5 w-5" />}
    </span>
    <h2 className="mt-5 text-lg font-semibold text-white">{title}</h2>
    {children ? <div className="mt-2 text-[15px] leading-relaxed text-secondary">{children}</div> : null}
    {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
  </div>
);

export default BlogNotice;
