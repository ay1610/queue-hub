import { GhostFrame, GhostLine, GhostProjection, GhostRegion } from "@/components/ghost/Ghost";
import type { MediaType } from "@/lib/tmdb/adapter";

import { MediaLayout } from "./MediaLayout";
import styles from "./detail.module.css";

const LABEL = {
  movie: "Loading movie",
  tv: "Loading TV show",
} as const satisfies Record<MediaType, string>;

/**
 * Loading state for a title page: the projected frame, the poster window, the title lines, the
 * details line and the actions. It sits in the loaded page's own layout and holds its rows' heights,
 * so little moves when the Title arrives.
 */
export function MediaDetailSkeleton({ mediaType }: { mediaType: MediaType }) {
  return (
    <GhostRegion label={LABEL[mediaType]}>
      <MediaLayout
        backdrop={
          <div className={styles.ghostProjection}>
            <GhostProjection pulse />
          </div>
        }
      >
        <div className={styles.posterCell}>
          <GhostFrame size="grid" pulse />
        </div>
        <div className={styles.sheetBody}>
          <div className={styles.ghostTitle}>
            <GhostLine width="title" pulse />
            <GhostLine width="label" pulse />
          </div>
          <div className={styles.ghostDetails}>
            <GhostLine width="label" pulse />
          </div>
          <div className={styles.ghostActions}>
            <GhostLine pulse />
            <GhostLine pulse />
            <GhostLine pulse />
          </div>
          <div className={styles.ghostOverview}>
            <GhostLine pulse />
            <GhostLine pulse />
            <GhostLine width="title" pulse />
          </div>
        </div>
      </MediaLayout>
    </GhostRegion>
  );
}
