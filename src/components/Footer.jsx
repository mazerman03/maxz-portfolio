import { profile, socials } from "../constants";
import { LogoMark } from "./Icons";
import { icons } from "./iconMap";
import SectionLink from "./ui/SectionLink";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-8 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <SectionLink id="top" className="inline-flex items-center gap-2.5 rounded-md">
            <LogoMark className="h-7 w-7" />
            <span className="font-semibold tracking-tight text-white">{profile.name}</span>
          </SectionLink>
          <p className="text-sm text-muted">
            © {year} {profile.name}. Built with React, Three.js and Tailwind CSS.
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
