import { profile, socials } from "../constants";
import { LogoMark } from "./Icons";
import { icons } from "./iconMap";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-8 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <a href="#top" className="inline-flex items-center gap-2.5 rounded-md">
            <LogoMark className="h-7 w-7" />
            <span className="font-semibold tracking-tight text-white">{profile.name}</span>
          </a>
          <p className="text-sm text-muted">
            © {year} {profile.name}. Built with React, Three.js and Tailwind CSS.
          </p>
          <p className="max-w-xl text-xs leading-relaxed text-muted">
            Chess models from{" "}
            <a
              href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line-strong underline-offset-2 hover:text-secondary"
            >
              “A Beautiful Game”
            </a>{" "}
            by ASWF &amp; Ed Mackey, licensed{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line-strong underline-offset-2 hover:text-secondary"
            >
              CC BY 4.0
            </a>
            .
          </p>
        </div>

        <ul className="flex gap-3" aria-label="Social links">
          {socials.map((social) => {
            const Icon = icons[social.icon];
            const external = social.href.startsWith("http");
            return (
              <li key={social.name}>
                <a
                  href={social.href}
                  className="icon-link"
                  aria-label={social.name}
                  title={social.name}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
