import * as React from "react";
import ReactCountryFlag from "react-country-flag";
import type { WatchProviderOptions } from "@/lib/types/tmdb";
import { useRegionStore } from "@/lib/stores/region-store";
import styles from "../media-detail/detail.module.css";
import { ProviderCard } from "./ProviderCard";

export interface MediaWhereToWatchProps {
  /** Providers in the selected region, or `null` when the region has none. */
  providers: WatchProviderOptions | null;
}

const GROUPS = [
  { key: "flatrate", label: "Stream" },
  { key: "rent", label: "Rent" },
  { key: "buy", label: "Buy" },
] as const;

/**
 * Lists where a Title can be streamed, rented or bought in the selected region.
 * A group with no providers is left out, so the page never says "none" beside a row of logos.
 * Only when no group has any does it say so, once.
 * @param providers - The title's providers in the selected region
 */
export function MediaWhereToWatch({ providers }: MediaWhereToWatchProps) {
  const { regionInfo, getRegionCode } = useRegionStore();
  const regionName = regionInfo?.english_name || "United States";

  const groups = GROUPS.flatMap(({ key, label }) => {
    const list = providers?.[key] ?? [];
    return list.length > 0 ? [{ key, label, list }] : [];
  });

  if (groups.length === 0) {
    return (
      <div>
        <p className={styles.empty}>No watch providers listed for {regionName}.</p>
        {providers?.link && <MoreLink href={providers.link} />}
      </div>
    );
  }

  return (
    <div>
      <p className={`${styles.label} ${styles.region}`}>
        Providers in
        <ReactCountryFlag
          countryCode={getRegionCode()}
          svg
          style={{ width: "1em", height: "1em" }}
          title={regionName}
        />
        <b>{regionName}</b>{" "}
        (change region in settings)
      </p>
      <dl className={styles.groups}>
        {groups.map(({ key, label, list }) => (
          <div key={key} className={styles.group}>
            <dt className={styles.label}>
              <b>{label}</b>
            </dt>
            <dd>
              {list.map((provider) => (
                <ProviderCard key={provider.provider_id} provider={provider} />
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {providers?.link && <MoreLink href={providers.link} />}
    </div>
  );
}

function MoreLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${styles.label} ${styles.more}`}>
      <b>More options on TMDB</b>
    </a>
  );
}
