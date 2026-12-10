import { authClient } from "@/lib/auth-client";
import { MediaRatingBadge } from "../media-rating-badge";
import { MediaTrailerDialog } from "../media-trailer-dialog";
import { RecommendFeature } from "../recommend/RecommendFeature";
import { WatchLaterButton } from "../watch-later/WatchLaterButton";
import type { TitleDetail } from "@/lib/title-detail/types";
import styles from "./detail.module.css";
import { SignedOutActions } from "./SignedOutActions";

interface MediaContentProps {
  detail: TitleDetail;
}

/** Square, flat action marks in the button type. The state fills (cobalt) come from the buttons. */
const ACTION =
  "h-11 w-auto rounded-none border-2 border-bench-ink px-4 py-0 shadow-none uppercase tracking-[0.1em] [font-variation-settings:'wdth'_72] [&_span]:text-sm [&_span]:font-extrabold";

export function MediaContent({ detail }: MediaContentProps) {
  const { id, mediaType, title, tagline, overview, genres, trailer, runtime, rating } = detail;
  // A Guest has a session, so only a visitor with none is sent to sign in. While the session
  // loads, neither set shows: the real buttons would ask the server for a list a visitor has none of.
  const { data: session, isPending } = authClient.useSession();
  return (
    <div className={styles.sheetBody}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {tagline && <p className={styles.tagline}>{tagline}</p>}
      </div>

      <div className={styles.details}>
        {rating && (
          <MediaRatingBadge
            voteAverage={rating.averageRating}
            votes={rating.numVotes ?? undefined}
          />
        )}
        <span className={styles.label}>
          Runtime <b>{runtime}</b>
        </span>
        {genres.length > 0 && (
          <ul className={`${styles.genres} ${styles.label}`} aria-label="Genres">
            {genres.map((genre) => (
              <li key={genre.id}>
                <b>{genre.name}</b>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.actions} role="group" aria-label="Media actions">
        <MediaTrailerDialog trailer={trailer} />
        {session ? (
          <>
            <WatchLaterButton
              mediaId={id}
              mediaType={mediaType}
              title={title}
              showText
              className={ACTION}
            />
            <RecommendFeature
              mediaId={id}
              mediaType={mediaType}
              mediaTitle={title}
              showText
              className={ACTION}
            />
          </>
        ) : (
          !isPending && <SignedOutActions className={ACTION} />
        )}
      </div>

      {overview && <p className={styles.overview}>{overview}</p>}
    </div>
  );
}
