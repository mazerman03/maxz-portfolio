import { useEffect, useState } from "react";

import { showBlogLink } from "../blog/config";
import { navLinks, profile } from "../constants";
import Link from "../router/Link";
import { useLocation } from "../router/hooks";
import { ArrowRightIcon, CloseIcon, LogoMark, MenuIcon } from "./Icons";
import SectionLink from "./ui/SectionLink";

const navIds = new Set(navLinks.map((link) => link.id));

const Navbar = () => {
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const onBlog = pathname === "/blog" || pathname.startsWith("/blog/");
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const current = onHome ? active : "";

  // Solid background once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy (home page only): highlight the link for the section crossing the middle of the viewport.
  // Re-runs when returning home, since the sections mount again.
  useEffect(() => {
    if (!onHome) return undefined;
    const sections = [...document.querySelectorAll("main section[id]")];
    if (!sections.length || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(navIds.has(entry.target.id) ? entry.target.id : "");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [onHome]);

  // Close the mobile menu with Escape or when the viewport grows past the breakpoint.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    const mql = window.matchMedia("(min-width: 768px)");
    const onChange = (event) => event.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mql.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKey);
      mql.removeEventListener("change", onChange);
    };
  }, [open]);

  const solid = scrolled || open;
  const close = () => setOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        solid ? "border-line bg-primary/85 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Primary" className="container-page flex h-16 items-center justify-between">
        <SectionLink id="top" className="flex items-center gap-2.5 rounded-md" onClick={close}>
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold tracking-tight text-white">{profile.name}</span>
        </SectionLink>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks
            .filter((link) => link.id !== "contact")
            .map((link) => (
              <li key={link.id}>
                <SectionLink
                  id={link.id}
                  aria-current={current === link.id ? "true" : undefined}
                  className={`rounded-md px-3 py-2 text-sm transition-colors duration-200 ${
                    current === link.id ? "text-accent-bright" : "text-secondary hover:text-white"
                  }`}
                >
                  {link.title}
                </SectionLink>
              </li>
            ))}
          {showBlogLink ? (
            <li className="ml-3">
              <Link to="/blog" aria-current={onBlog ? "page" : undefined} className="btn-primary px-4 py-2">
                Blog
              </Link>
            </li>
          ) : null}
          <li className={showBlogLink ? "ml-2" : "ml-3"}>
            <SectionLink
              id="contact"
              aria-current={current === "contact" ? "true" : undefined}
              className="btn-outline px-4 py-2"
            >
              Contact
            </SectionLink>
          </li>
        </ul>

        <button
          type="button"
          className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-white-100 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </nav>

      <div id="mobile-menu" className={`border-t border-line md:hidden ${open ? "block" : "hidden"}`}>
        <ul className="container-page flex flex-col py-3">
          {navLinks.map((link) => (
            <li key={link.id}>
              <SectionLink
                id={link.id}
                onClick={close}
                aria-current={current === link.id ? "true" : undefined}
                className={`flex items-center justify-between rounded-lg px-2 py-3 text-base transition-colors ${
                  current === link.id ? "text-accent-bright" : "text-secondary hover:text-white"
                }`}
              >
                {link.title}
                <span aria-hidden="true" className="font-mono text-xs text-muted">
                  #{link.id}
                </span>
              </SectionLink>
            </li>
          ))}
          {showBlogLink ? (
            <li className="pb-1 pt-3">
              <Link
                to="/blog"
                onClick={close}
                aria-current={onBlog ? "page" : undefined}
                className="btn-primary w-full justify-between"
              >
                Blog
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
    </header>
  );
};

export default Navbar;
