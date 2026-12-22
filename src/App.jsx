import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";

import { Footer, Navbar } from "./components";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import RouterProvider from "./router/RouterProvider";
import { useLocation } from "./router/hooks";

// The blog is code-split so the home page doesn't download it.
const BlogIndex = lazy(() => import("./pages/BlogIndex"));
const BlogPost = lazy(() => import("./pages/BlogPost"));

const decode = (segment) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

const renderPage = (pathname) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/" || path === "/index.html") return <Home />;
  if (path === "/blog") return <BlogIndex />;

  const tag = path.match(/^\/blog\/tag\/([^/]+)$/);
  if (tag) return <BlogIndex tagFromPath={decode(tag[1])} />;

  const post = path.match(/^\/blog\/([^/]+)$/);
  if (post) {
    const slug = decode(post[1]);
    return <BlogPost key={slug} slug={slug} />;
  }
  return <NotFound />;
};

const Page = () => {
  const { pathname } = useLocation();
  return <Suspense fallback={<div aria-busy="true" className="min-h-[80svh]" />}>{renderPage(pathname)}</Suspense>;
};

const App = () => (
  // reducedMotion="user" turns off transform animations for visitors who prefer reduced motion.
  <MotionConfig reducedMotion="user">
    <RouterProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="relative min-h-screen overflow-x-clip bg-primary">
        <Navbar />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          <Page />
        </main>
        <Footer />
      </div>
    </RouterProvider>
  </MotionConfig>
);

export default App;
