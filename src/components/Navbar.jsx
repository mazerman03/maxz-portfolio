import { useEffect, useState } from "react";

import { navLinks, profile } from "../constants";
import { CloseIcon, LogoMark, MenuIcon } from "./Icons";

const navIds = new Set(navLinks.map((link) => link.id));

const Navbar = () => {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Solid background once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy: highlight the link for the section crossing the middle of the viewport.
  useEffect(() => {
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
  }, []);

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        solid ? "border-line bg-primary/85 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Primary" className="container-page flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 rounded-md" onClick={() => setOpen(false)}>
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold tracking-tight text-white">{profile.name}</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks
            .filter((link) => link.id !== "contact")
            .map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={active === link.id ? "true" : undefined}
                  className={`rounded-md px-3 py-2 text-sm transition-colors duration-200 ${
                    active === link.id ? "text-accent-bright" : "text-secondary hover:text-white"
                  }`}
                >
                  {link.title}
                </a>
              </li>
            ))}
          <li className="ml-3">
            <a
              href="#contact"
              aria-current={active === "contact" ? "true" : undefined}
              className="btn-outline px-4 py-2"
            >
              Contact
            </a>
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
              <a
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                aria-current={active === link.id ? "true" : undefined}
                className={`flex items-center justify-between rounded-lg px-2 py-3 text-base transition-colors ${
                  active === link.id ? "text-accent-bright" : "text-secondary hover:text-white"
                }`}
              >
                {link.title}
                <span aria-hidden="true" className="font-mono text-xs text-muted">
                  #{link.id}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
};

export default Navbar;
