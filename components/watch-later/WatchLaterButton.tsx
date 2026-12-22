"use client";

import React from "react";
import { benchAction } from "@/components/ui/bench-action";
import { Check, Loader2, Plus } from "lucide-react";
import { useIsInWatchLater, useToggleWatchLater } from "@/lib/watch-later-hooks";
import { WatchLaterMediaType } from "@/lib/types/watch-later";
import { toast } from "sonner";

interface WatchLaterButtonProps {
  mediaId: number;
  mediaType: WatchLaterMediaType;
  className?: string;
  title?: string; // Optional title for the media item to display in toast
  /** Text strip (title page) instead of the 2.75rem icon square (card). */
  showText?: boolean;
}

export function WatchLaterButton({
  mediaId,
  mediaType,
  className,
  title,
  showText = false,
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

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={checking}
      aria-busy={checking || undefined}
      aria-label={checking ? "Checking watch list" : isActive ? "In Watch List" : "Watch Later"}
      className={benchAction({
        size: showText ? "text" : "icon",
        marked: isActive === true,
        className,
      })}
    >
      {checking ? (
        <Loader2 aria-hidden className="motion-safe:animate-spin" />
      ) : isActive ? (
        <Check aria-hidden />
      ) : (
        <Plus aria-hidden />
      )}
      {showText && (
        <span>{checking ? "Checking" : isActive ? "In Watch List" : "Watch Later"}</span>
      )}
    </button>
  );
}
