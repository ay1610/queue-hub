"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Plus } from "lucide-react";
import { useIsInWatchLater, useToggleWatchLater } from "@/lib/watch-later-hooks";
import { WatchLaterMediaType } from "@/lib/types/watch-later";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface WatchLaterButtonProps {
  mediaId: number;
  mediaType: WatchLaterMediaType;
  className?: string;
  title?: string; // Optional title for the media item to display in toast
  /**
   * Force showing text label next to the icon. If undefined, we'll infer based on width classes
   * (w-auto or w-full). This avoids accidental text rendering for tiny icon buttons like w-8/w-9.
   */
  showText?: boolean;
  /** Optional override for the underlying button variant (default/outline/ghost/secondary) */
  variant?: "default" | "outline" | "ghost" | "secondary" | "destructive" | "link";
}

export function WatchLaterButton({
  mediaId,
  mediaType,
  className,
  title,
  showText,
  variant,
}: WatchLaterButtonProps) {
  const isActive = useIsInWatchLater(mediaId, mediaType);
  // Until the list loads, "Watch Later" would be a guess, and a click could remove a saved title.
  const checking = isActive === undefined;
  const toggle = useToggleWatchLater();

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Only the toast copy reads this; toggle() decides from the cache itself.
    const action = isActive ? "remove" : "add";
    const toastOptions = { position: "bottom-center" as const };

    // Create toast messages with title if available
    const titlePrefix = title ? `"${title}"` : "Item";
    const loadingMessage =
      action === "add"
        ? `Adding ${titlePrefix} to watch list...`
        : `Removing ${titlePrefix} from watch list...`;
    const errorMessage = `Failed to ${action === "add" ? "add" : "remove"} ${titlePrefix.toLowerCase()}`;

    const toastId = toast.loading(loadingMessage, toastOptions);

    try {
      const saved = await toggle(mediaId, mediaType);
      toast.success(
        saved ? `${titlePrefix} added to watch list` : `${titlePrefix} removed from watch list`,
        { id: toastId, ...toastOptions }
      );
    } catch (error) {
      toast.error(errorMessage, {
        id: toastId,
        ...toastOptions,
      });
      console.error("Error toggling watch-later:", error);
    }
  };

  // Determine whether text is shown
  // Prefer explicit prop; otherwise only enable for wide buttons (w-auto or w-full)
  const hasTextClass =
    typeof showText === "boolean"
      ? showText
      : Boolean(className?.includes("w-auto") || className?.includes("w-full"));

  return (
    <Button
      onClick={handleClick}
      disabled={checking}
      aria-busy={checking || undefined}
      aria-label={checking ? "Checking watch list" : isActive ? "In Watch List" : "Watch Later"}
      variant={variant ?? (isActive ? "default" : "outline")}
      size={hasTextClass ? "sm" : "icon"}
      className={cn(
        "relative transition-all duration-200 group whitespace-nowrap",
        // Only apply filled active style if caller didn't supply a custom variant
        (!variant && isActive) && "bg-primary/90 text-primary-foreground hover:bg-primary",
        className
      )}
    >
      {checking ? (
        <Loader2
          aria-hidden
          className={cn("h-4 w-4 motion-safe:animate-spin", hasTextClass ? "mr-1" : "")}
        />
      ) : isActive ? (
        <Check className={cn(
          "h-4 w-4 transition-all duration-300 ease-out group-hover:scale-110",
          hasTextClass ? "mr-1" : ""
        )} />
      ) : (
        <Plus className={cn(
          "h-4 w-4 transition-all duration-300 ease-out group-hover:scale-110",
          hasTextClass ? "mr-1" : ""
        )} />
      )}
      {hasTextClass && (
        <span className="text-xs font-medium whitespace-nowrap overflow-visible">
          {checking ? "Checking" : isActive ? "In Watch List" : "Watch Later"}
        </span>
      )}
    </Button>
  );
}
