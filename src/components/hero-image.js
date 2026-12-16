import Image from "next/image";
import { preload } from "react-dom";

// Only reuse the bundled WebPs for this exact Sanity asset. A replacement
// in the CMS immediately uses the normal responsive Next image pipeline.
const bundledHero =
  "https://cdn.sanity.io/images/v4cqqb6t/production/a4f009614f88c6b0d326e7892a79fa0f69dbe68b-1800x655.jpg";
const heroSrcSet = [750, 1200, 1800]
  .map((width) => `/pvg-hero-${width}.webp ${width}w`)
  .join(", ");

export default function HeroImage({ src, alt, className }) {
  const props = {
    width: 1800,
    height: 655,
    sizes: "100vw",
    fetchPriority: "high",
    className,
  };
  if (src !== bundledHero) {
    return <Image {...props} src={src} alt={alt} preload />;
  }

  const fallback = "/pvg-hero-1200.webp";
  preload(fallback, {
    as: "image",
    imageSrcSet: heroSrcSet,
    imageSizes: props.sizes,
    fetchPriority: "high",
  });
  return <img {...props} src={fallback} srcSet={heroSrcSet} alt={alt} />;
}
