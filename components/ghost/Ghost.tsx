import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import styles from "./ghost.module.css";

/**
 * Ghost pieces: the empty shapes a screen shows while it waits for data.
 * Each piece is hidden from assistive tech. The region around the pieces says "busy" and has a name.
 * Pages compose these inside RailPage, RailSection, RailBand and RailGutter.
 */

/** `cell` and `cell-lg` are fixed rail cells. `grid` fills its parent. */
export type GhostFrameSize = "cell" | "cell-lg" | "grid";

/** Widths of a text line: a title, a small label, or a full line of text. */
export type GhostLineWidth = "title" | "label" | "text";

type PieceProps = {
  /** Steps between 60% and 30% opacity. Off leaves a still window. */
  pulse?: boolean;
  className?: string;
};

const FRAME_SIZE: Record<GhostFrameSize, string> = {
  cell: styles.cell,
  "cell-lg": styles.cellLg,
  grid: styles.grid,
};

/** An empty 2:3 frame window with its corner punched. */
export function GhostFrame({
  size = "grid",
  pulse = false,
  className,
}: PieceProps & { size?: GhostFrameSize }) {
  return (
    <div
      className={cn(styles.frame, FRAME_SIZE[size], pulse && styles.pulse, className)}
      aria-hidden
    />
  );
}

/** A flat bar standing in for one line of text. */
export function GhostLine({
  width = "text",
  pulse = false,
  className,
}: PieceProps & { width?: GhostLineWidth }) {
  return (
    <div
      className={cn(styles.line, styles[width], pulse && styles.pulse, className)}
      aria-hidden
    />
  );
}

/** An empty 16:9 projected frame with its corner punched. */
export function GhostProjection({ pulse = false, className }: PieceProps) {
  return <div className={cn(styles.projection, pulse && styles.pulse, className)} aria-hidden />;
}

/** A row of frame windows, for a rail band. */
export function GhostRow({
  count = 8,
  size = "cell",
  pulse = false,
}: { count?: number; size?: Exclude<GhostFrameSize, "grid">; pulse?: boolean }) {
  return (
    <div className={styles.row} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <GhostFrame key={i} size={size} pulse={pulse} />
      ))}
    </div>
  );
}

/** A title card's ghost: window, edge print and title. */
export function GhostCard({ pulse = false }: { pulse?: boolean }) {
  return (
    <div aria-hidden>
      <GhostFrame size="grid" pulse={pulse} />
      <GhostLine width="label" pulse={pulse} className="mt-2" />
      <GhostLine width="title" pulse={pulse} className="mt-2" />
    </div>
  );
}

/** A busy, named region around a set of pieces. */
export function GhostRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="region" aria-label={label} aria-busy="true" className={className}>
      {children}
    </div>
  );
}

/** The grid that results and feeds sit in, filled with card ghosts. */
export function GhostCardGrid({
  label,
  count = 10,
  pulse = true,
}: {
  label: string;
  count?: number;
  pulse?: boolean;
}) {
  return (
    <GhostRegion
      label={label}
      className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {Array.from({ length: count }, (_, i) => (
        <GhostCard key={i} pulse={pulse} />
      ))}
    </GhostRegion>
  );
}
