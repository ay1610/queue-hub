import Link from "next/link";
import { QueueHubMark } from "@/components/brand/QueueHubMark";
import styles from "./chrome.module.css";

/** The mark beside "QUEUE HUB" in wordmark type. Links home. */
export function Wordmark() {
  return (
    <Link href="/" className={styles.wordmark} aria-label="Queue Hub home">
      <QueueHubMark />
      <span className={styles.wordmarkText}>Queue Hub</span>
    </Link>
  );
}
