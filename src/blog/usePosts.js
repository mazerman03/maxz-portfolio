import { useCallback, useEffect, useState } from "react";

import { blogConfigured } from "./config";
import { loadPost, loadPosts, peekPost, peekPosts, postIsFresh, postsAreFresh } from "./ghost";

/**
 * Every published post, newest first.
 * status: "unconfigured" | "loading" | "ready" | "error"
 */
export function usePosts() {
  const [state, setState] = useState(() => {
    if (!blogConfigured) return { status: "unconfigured", posts: [] };
    const cached = peekPosts();
    return cached ? { status: "ready", posts: cached } : { status: "loading", posts: [] };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!blogConfigured || (attempt === 0 && postsAreFresh())) return undefined;
    let active = true;
    loadPosts()
      .then((posts) => {
        if (active) setState({ status: "ready", posts });
      })
      .catch(() => {
        // Keep showing cached posts if a background refresh fails.
        if (active) setState((current) => (current.status === "ready" ? current : { status: "error", posts: [] }));
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading", posts: [] });
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, retry };
}

/**
 * One post with its content. While the content loads, `post` may already hold the summary
 * from the list (title, banner, tags) so the header can render right away.
 * status: "unconfigured" | "loading" | "ready" | "notfound" | "error"
 */
export function usePost(slug) {
  const [state, setState] = useState(() => {
    if (!blogConfigured) return { status: "unconfigured", post: null };
    const cached = peekPost(slug);
    return cached?.html != null ? { status: "ready", post: cached } : { status: "loading", post: cached };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!blogConfigured || (attempt === 0 && postIsFresh(slug))) return undefined;
    let active = true;
    loadPost(slug)
      .then((post) => {
        if (active) setState(post ? { status: "ready", post } : { status: "notfound", post: null });
      })
      .catch(() => {
        if (active) {
          setState((current) => (current.post?.html != null ? current : { status: "error", post: current.post }));
        }
      });
    return () => {
      active = false;
    };
  }, [slug, attempt]);

  const retry = useCallback(() => {
    setState((current) => ({ status: "loading", post: current.post }));
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, retry };
}
