import Link from "../../router/Link";
import { useLocation } from "../../router/hooks";

/**
 * Link to a section of the home page (e.g. id="contact"). On the home page it stays a plain
 * in-page anchor with smooth scrolling; from other pages it goes home and jumps to the section.
 */
const SectionLink = ({ id, ...props }) => {
  const { pathname } = useLocation();
  if (pathname === "/") return <a {...props} href={`#${id}`} />;
  return <Link {...props} to={id === "top" ? "/" : `/#${id}`} />;
};

export default SectionLink;
