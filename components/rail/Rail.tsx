import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./rail.module.css";

/** A screen that leads with rails: it owns the gutter and the spacing between sections. */
export function RailPage({ children, label }: { children: ReactNode; label: string }) {
  return (
    <main className={styles.root} aria-label={label}>
      {children}
    </main>
  );
}

export function RailPageHead({ title, note }: { title: ReactNode; note?: ReactNode }) {
  return (
    <header className={styles.pageHead}>
      <h1 className={styles.pageTitle}>{title}</h1>
      {note && <p className={styles.pageNote}>{note}</p>}
    </header>
  );
}

/** One titled rail. Pass `href` for a "See all" link. */
export function RailSection({
  id,
  title,
  href,
  loading = false,
  children,
}: {
  id: string;
  title: string;
  href?: string;
  /** Marks the section as loading for assistive tech. */
  loading?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={styles.section} aria-labelledby={id} aria-busy={loading || undefined}>
      <div className={styles.head}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        {href && (
          <Link href={href} className={styles.more}>
            See all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** The film band frames sit on, with a sprocket row along each edge. */
export function RailBand({ children }: { children: ReactNode }) {
  return <div className={styles.band}>{children}</div>;
}

/** Empty punched windows, shown while a rail loads. */
export function RailGhosts({ count = 8 }: { count?: number }) {
  return (
    <div className={styles.ghostRow} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={styles.ghost} />
      ))}
    </div>
  );
}

/** Gutter for content that sits under a rail heading but is not on a band, such as a result grid. */
export function RailGutter({ children }: { children: ReactNode }) {
  return <div className={styles.gutter}>{children}</div>;
}
