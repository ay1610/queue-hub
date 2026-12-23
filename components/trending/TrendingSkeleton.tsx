import { GhostCardGrid, GhostProjection } from "@/components/ghost/Ghost";
import { RailGutter, RailPage, RailSection } from "@/components/rail/Rail";

import { TRENDING } from "./trending-config";
import type { MediaType } from "@/lib/tmdb/adapter";

/**
 * Loading state for a trending feed: the hero's projected frame, then the rail heading
 * over a grid of empty frame windows. It sits in the same wrappers as the loaded feed.
 */
export function TrendingSkeleton({
  mediaType = "movie",
  showHero = true,
}: {
  mediaType?: MediaType;
  showHero?: boolean;
}) {
  const copy = TRENDING[mediaType];
  return (
    <RailPage label={`${copy.heading}, loading`} loading>
      {showHero && (
        <div className="mb-8">
          <RailGutter>
            <GhostProjection pulse />
          </RailGutter>
        </div>
      )}
      <RailSection id={`feed-${mediaType}`} title={copy.heading} loading>
        <RailGutter>
          <GhostCardGrid label={`Loading trending ${copy.plural}`} />
        </RailGutter>
      </RailSection>
    </RailPage>
  );
}
