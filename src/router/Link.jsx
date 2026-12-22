import { useNavigate } from "./hooks";

const isModifiedClick = (event) => event.metaKey || event.altKey || event.ctrlKey || event.shiftKey;

/**
 * An <a> for links inside the site: plain clicks change the page without a reload, while
 * Cmd/Ctrl-click, middle-click and target="_blank" keep their usual browser behavior.
 */
export default function Link({ to, replace = false, state = null, scroll = true, onClick, target, ...props }) {
  const navigate = useNavigate();

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || isModifiedClick(event)) return;
    if (target && target !== "_self") return;
    event.preventDefault();
    navigate(to, { replace, state, scroll });
  };

  return <a {...props} href={to} target={target} onClick={handleClick} />;
}
