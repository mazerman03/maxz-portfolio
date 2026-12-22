import { useEffect, useState } from "react";

import { CheckIcon, LinkIcon } from "../Icons";

/** Copies the current page's address (without any #anchor) to the clipboard. */
const CopyLinkButton = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
    } catch {
      // Clipboard unavailable (insecure context or permission denied): the address bar still works.
    }
  };

  return (
    <button type="button" onClick={copy} className="btn-outline px-4 py-2">
      {copied ? <CheckIcon className="h-4 w-4 text-accent-bright" /> : <LinkIcon className="h-4 w-4" />}
      <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
    </button>
  );
};

export default CopyLinkButton;
