import Image from "next/image";
import * as React from "react";
import styles from "../media-detail/detail.module.css";

interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

interface ProviderCardProps {
  provider: Provider;
}

/** One provider's logo and name, printed on a frame line. Not a link: TMDB supplies none per provider. */
export function ProviderCard({ provider }: ProviderCardProps) {
  return (
    <div className={styles.provider}>
      <Image
        src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
        alt=""
        width={48}
        height={48}
      />
      <span>{provider.provider_name}</span>
    </div>
  );
}
