import React from "react";
import styles from "./detail.module.css";

interface MediaLayoutProps {
  /** The backdrop, held as a projected frame above the sheet. */
  backdrop?: React.ReactNode;
  children: React.ReactNode;
}

export function MediaLayout({ backdrop, children }: MediaLayoutProps) {
  return (
    <div className={styles.page}>
      {backdrop}
      <div className={styles.sheet}>{children}</div>
    </div>
  );
}
