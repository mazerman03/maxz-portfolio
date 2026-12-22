import { useEffect } from "react";

const descriptionTag = () => document.querySelector('meta[name="description"]');

// The home page's title and description, as written in index.html.
const defaults = {
  title: document.title,
  description: descriptionTag()?.getAttribute("content") ?? "",
};

/** Sets the tab title and meta description for the current page (defaults: the home page's). */
export default function usePageMeta({ title, description } = {}) {
  useEffect(() => {
    document.title = title || defaults.title;
    descriptionTag()?.setAttribute("content", description || defaults.description);
  }, [title, description]);
}
