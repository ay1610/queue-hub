import { cn } from "@/lib/utils";

/**
 * The Cutting Bench action button: square, a 2px line, ink at rest and cobalt on hover.
 * A saved or sent state is cobalt tape: cobalt fill with on-cobalt text.
 * `icon` is the 2.75rem square under a card, `text` is the 2.75rem strip on the title page.
 * Class names are written out in full so Tailwind can find them.
 */
export function benchAction({
  size,
  marked = false,
  className,
}: {
  size: "icon" | "text";
  marked?: boolean;
  className?: string;
}) {
  return cn(
    "relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-none border-2",
    "font-extrabold uppercase tracking-[0.1em] [font-variation-settings:'wdth'_72]",
    "transition-colors duration-150 ease-[var(--ease-gate)]",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-bench-cobalt",
    "disabled:cursor-progress disabled:opacity-70 [&_svg]:size-4 [&_svg]:shrink-0",
    size === "icon" ? "size-11 p-0" : "h-11 px-4 text-sm",
    marked
      ? [
          "border-bench-cobalt bg-bench-cobalt text-bench-on-cobalt",
          "not-disabled:hover:border-[color-mix(in_oklab,var(--bench-cobalt)_82%,var(--bench-ink))] not-disabled:hover:bg-[color-mix(in_oklab,var(--bench-cobalt)_82%,var(--bench-ink))]",
          "not-disabled:active:border-[color-mix(in_oklab,var(--bench-cobalt)_70%,var(--bench-ink))] not-disabled:active:bg-[color-mix(in_oklab,var(--bench-cobalt)_70%,var(--bench-ink))]",
        ]
      : "border-bench-ink bg-transparent text-bench-ink not-disabled:hover:border-bench-cobalt not-disabled:hover:text-bench-cobalt",
    className
  );
}
