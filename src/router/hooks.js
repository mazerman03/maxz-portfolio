import { createContext, useContext } from "react";

// A deliberately small client-side router: the site only has the home page, /blog and /blog/<slug>.
export const RouterContext = createContext(null);

const useRouter = () => {
  const router = useContext(RouterContext);
  if (!router) throw new Error("Router hooks must be used inside <RouterProvider>.");
  return router;
};

/** The current location: { pathname, search, hash, state }. */
export const useLocation = () => useRouter().location;

/** navigate(to, { replace, state, scroll }) changes the page without a full reload. */
export const useNavigate = () => useRouter().navigate;
