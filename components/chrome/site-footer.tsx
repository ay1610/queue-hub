import Image from "next/image";
import styles from "./chrome.module.css";

/** Closes every app page: a hairline, then the TMDB attribution TMDB's terms require. */
export function SiteFooter() {
  return (
    <footer className={`${styles.scope} ${styles.footer} mt-8`}>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Image src="/tmdb_logo.svg" alt="TMDB logo" height={24} width={24} className="h-6 w-6 shrink-0" />
        <p className="max-w-[65ch] text-sm leading-normal">
          This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
        </p>
      </div>
    </footer>
  );
}
