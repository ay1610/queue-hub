import Image from "next/image";
import Link from "next/link";
import type { BenchFrame, HouseFrame } from "./load-bench";
import { DemoActions } from "./demo-actions";
import { QueueHubMark } from "@/components/brand/QueueHubMark";
import styles from "./bench.module.css";

const poster = (path: string, size: "w342" | "w500") => `https://image.tmdb.org/t/p/${size}${path}`;
const edge = (n: number) => String(n).padStart(2, "0");

/** One punched window on the rail. With no poster it stays an empty frame, labelled with the title. */
function Frame({ frame, sizes, priority }: { frame: BenchFrame; sizes: string; priority?: boolean }) {
  return (
    <div className={styles.window}>
      {frame.poster ? (
        <Image src={poster(frame.poster, "w342")} alt={frame.title} fill sizes={sizes} priority={priority} />
      ) : (
        <span className={styles.windowLabel}>{frame.title}</span>
      )}
    </div>
  );
}

const PLACEHOLDER_RAIL: BenchFrame[] = Array.from({ length: 8 }, (_, i) => ({
  id: -i - 1,
  title: "Trending titles are loading",
  poster: null,
}));

export function FrontDoor({ rail, house }: { rail: BenchFrame[]; house: HouseFrame[] }) {
  const frames = rail.length > 0 ? rail : PLACEHOLDER_RAIL;
  const [queued, sent, received] = house;

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href="/" className={styles.wordmark} aria-label="Queue Hub home">
          <QueueHubMark />
          <span className={styles.wordmarkText}>Queue Hub</span>
        </Link>
        <Link href="/sign-in" className={styles.topLink}>
          Sign in
        </Link>
      </header>

      <main>
        <section className={styles.rail} aria-labelledby="rail-heading">
          <h2 id="rail-heading" className="sr-only">
            Trending movies this week
          </h2>
          <div className={styles.railScroll} tabIndex={0} aria-label="Trending movies this week, scrollable">
            <ol className={styles.railTrack}>
              {frames.map((frame, i) => (
                <li key={frame.id} className={styles.railCell}>
                  {i === 0 && rail.length > 0 && <span className={styles.tape}>No. 1 this week</span>}
                  <Frame frame={frame} sizes="(max-width: 640px) 132px, 14vw" priority={i < 4} />
                  <span className={styles.edgeNumber} aria-hidden>
                    {edge(i + 1)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.lede}>
          <h1 className={styles.hook}>Your queue, cut by the people you trust.</h1>
          <div className={styles.ledeSide}>
            <p className={styles.pitch}>
              Save films and shows to one queue, see what&rsquo;s trending this week, and pass a title to a friend
              with a note that lands in their queue.
            </p>
            <DemoActions />
          </div>
        </section>

        {queued && sent && received && (
          <section className={styles.verbs} aria-labelledby="verbs-heading">
            <h2 id="verbs-heading" className={styles.verbsHeading}>
              <span>Pick it.</span> <span>Pass it on.</span> <span>Get one back.</span>
            </h2>
            <div className={styles.verbScroll}>
              <ol className={styles.verbTrack}>
                <li className={styles.verb}>
                  <div className={styles.verbFrame}>
                    <span className={styles.tape}>In your queue</span>
                    <Frame frame={queued} sizes="(max-width: 640px) 168px, 17vw" />
                  </div>
                  <p className={styles.verbText}>
                    <strong>Pick it</strong> Save a title and it&rsquo;s taped to your queue, in the order you added
                    it.
                  </p>
                </li>
                <li className={styles.verb}>
                  <div className={styles.verbFrame}>
                    <span className={styles.tape}>Sent with a note</span>
                    <Frame frame={sent} sizes="(max-width: 640px) 168px, 17vw" />
                  </div>
                  <p className={styles.verbText}>
                    <strong>Pass it on</strong> Send a title to someone you know, with a short note about why.
                  </p>
                </li>
                <li className={styles.verb}>
                  <div className={styles.verbFrame}>
                    <Frame frame={received} sizes="(max-width: 640px) 168px, 17vw" />
                    <figure className={styles.note}>
                      <blockquote>{received.message}</blockquote>
                      <figcaption>From Queue Hub, in every demo</figcaption>
                    </figure>
                  </div>
                  <p className={styles.verbText}>
                    <strong>Get one back</strong> Titles people send you land in your queue with their note. Your demo
                    starts with three from us.
                  </p>
                </li>
              </ol>
            </div>
          </section>
        )}
      </main>

      <footer className={styles.foot}>
        <Image src="/tmdb_logo.svg" alt="TMDB" width={28} height={28} />
        <p>This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</p>
      </footer>
    </div>
  );
}
