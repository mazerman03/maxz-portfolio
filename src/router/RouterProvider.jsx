import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { RouterContext } from "./hooks";

let keySeq = 0;
const createKey = () => `${Date.now().toString(36)}.${(keySeq += 1).toString(36)}`;

const readLocation = () => {
  const { pathname, search, hash } = window.location;
  const entry = window.history.state;
  return { pathname, search, hash, key: entry?.key ?? null, state: entry?.usr ?? null };
};

// Tag the history entry the page loaded on, so its scroll position can be restored on Back.
const initialLocation = () => {
  if (!window.history.state?.key) {
    window.history.replaceState({ ...window.history.state, key: createKey() }, "");
  }
  return readLocation();
};

// Page changes jump; `html { scroll-behavior: smooth }` is meant for in-page anchors only.
const jump = (scroll) => {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  // Apply the override now: Chrome skips the style update for scrollTo(0, 0) and would still animate.
  void getComputedStyle(root).scrollBehavior;
  scroll();
  root.style.scrollBehavior = previous;
};

const scrollToHash = (hash) => {
  if (!hash || hash === "#") return false;
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // Malformed escape: look the id up as written.
  }
  const target = document.getElementById(id);
  if (!target) return false;
  jump(() => target.scrollIntoView());
  return true;
};

export default function RouterProvider({ children }) {
  const [location, setLocation] = useState(initialLocation);
  const current = useRef(location);
  const positions = useRef(new Map());
  const pending = useRef(null);

  const go = useCallback((next, navigation, sync) => {
    pending.current = navigation;
    current.current = next;
    if (sync) flushSync(() => setLocation(next));
    else setLocation(next);
  }, []);

  const navigate = useCallback(
    (to, { replace = false, state = null, scroll = true } = {}) => {
      const url = new URL(to, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.assign(url.href);
        return;
      }
      const from = current.current;
      if (from.key) positions.current.set(from.key, window.scrollY);
      const key = replace && from.key ? from.key : createKey();
      window.history[replace ? "replaceState" : "pushState"]({ key, usr: state }, "", url.pathname + url.search + url.hash);
      const next = readLocation();
      go(next, { type: replace ? "replace" : "push", scroll, pageChanged: next.pathname !== from.pathname }, false);
    },
    [go],
  );

  useEffect(() => {
    const onPopState = () => {
      const from = current.current;
      const next = readLocation();
      if (next.pathname === from.pathname && next.search === from.search) {
        // An in-page anchor, or Back/Forward between anchors: the browser scrolls by itself.
        go(next, null, false);
        return;
      }
      if (from.key) positions.current.set(from.key, window.scrollY);
      // Render synchronously so the old page's height is gone before scrolling.
      go(next, { type: "pop", scroll: true, pageChanged: next.pathname !== from.pathname }, true);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [go]);

  useLayoutEffect(() => {
    const navigation = pending.current;
    pending.current = null;
    if (!navigation) return;

    if (navigation.scroll) {
      const saved = navigation.type === "pop" && location.key ? positions.current.get(location.key) : undefined;
      if (saved !== undefined) jump(() => window.scrollTo(0, saved));
      else if (!scrollToHash(location.hash)) jump(() => window.scrollTo(0, 0));
    }
    if (navigation.pageChanged && navigation.type !== "replace") {
      // Screen readers continue from the start of the new page instead of the link that was clicked.
      document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [location]);

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}
