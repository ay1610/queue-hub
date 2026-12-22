import Image from "next/image";
import Link from "next/link";
import React from "react";

import primary from "@/components/bench/bench-primary.module.css";

import styles from "./MediaHero.module.css";

type MediaHeroProps = {
  title: string;
  overview: string;
  backdropPath: string;
  detailsLink: string;
};

/**
 * MediaHero is a shared component for displaying a hero section for movies or TV shows.
 * The backdrop is held in a punched frame; title, overview and the action sit on a solid ground slip.
 * @param title - The title of the media.
 * @param overview - The overview or description of the media.
 * @param backdropPath - The backdrop image path for the media.
 * @param detailsLink - The link to the details page for the media.
 */
export function MediaHero({ title, overview, backdropPath, detailsLink }: MediaHeroProps) {
  const backdropUrl = backdropPath ? `https://image.tmdb.org/t/p/w1280${backdropPath}` : null;

  return (
    <section className={styles.hero} aria-label={`Hero section for ${title}`}>
      <div className={styles.still}>
        {backdropUrl && (
          <Image src={backdropUrl} alt={`Backdrop for ${title}`} fill sizes="100vw" priority />
        )}
      </div>
      <div className={styles.slip}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.overview}>{overview}</p>
        <Link href={detailsLink} className={`${primary.primary} ${styles.action}`}>
          Details
        </Link>
      </div>
    </section>
  );
}
