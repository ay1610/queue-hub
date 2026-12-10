import Image from "next/image";
import styles from "./detail.module.css";

/**
 * The title's still, projected as a flat frame: frame line, one punched corner, no blur or dimming.
 * The home hero keeps `MediaBackdrop`; the detail page uses this.
 */
export function MediaProjection({ src, alt }: { src: string; alt: string }) {
  return (
    <div className={styles.projection}>
      <Image src={src} alt={alt} fill sizes="100vw" priority />
    </div>
  );
}
