import { useState } from "react";

import { ghostSrcSet } from "../../blog/format";
import { LogoMark } from "../Icons";

/**
 * A post's banner image, cropped to fill its container. Posts without a banner (or whose image
 * fails to load) get a branded placeholder instead, so every card keeps the same shape.
 */
const PostBanner = ({ src, alt = "", sizes, priority = false, className = "" }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div aria-hidden="true" className={`relative grid h-full w-full place-items-center overflow-hidden bg-surface ${className}`}>
        <div className="bg-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(34,197,94,0.2),transparent_60%)]" />
        <LogoMark className="relative h-11 w-11 opacity-90" />
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={ghostSrcSet(src)}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
};

export default PostBanner;
