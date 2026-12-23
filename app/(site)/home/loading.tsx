import { GhostRow } from "@/components/ghost/Ghost";
import { RailBand, RailPage, RailPageHead, RailSection } from "@/components/rail/Rail";
import { TRENDING } from "@/components/trending/trending-config";

export default function HomeLoading() {
  return (
    <RailPage label="Home Page Loading">
      <RailPageHead title="Trending this week" />
      {(["movie", "tv"] as const).map((mediaType) => (
        <RailSection
          key={mediaType}
          id={`trending-${mediaType}`}
          title={TRENDING[mediaType].heading}
          loading
        >
          <RailBand>
            <GhostRow />
          </RailBand>
        </RailSection>
      ))}
    </RailPage>
  );
}
