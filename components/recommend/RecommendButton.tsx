import * as React from "react";
import { SendIcon, Loader2 } from "lucide-react";
import { benchAction } from "@/components/ui/bench-action";

interface RecommendButtonProps extends React.ComponentPropsWithoutRef<"button"> {
  onClick?: () => void;
  "aria-label"?: string;
  isLoading?: boolean;
  hasRecommended?: boolean;
  showText?: boolean;
}

/**
 * Reusable button for recommending a movie or TV show.
 * Includes support for loading state and text display.
 */
export function RecommendButton({
  onClick,
  "aria-label": ariaLabel = "Recommend to a Friend",
  isLoading = false,
  hasRecommended = false,
  showText = false,
  className,
  ...props
}: RecommendButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-busy={isLoading || undefined}
      className={benchAction({
        size: showText ? "text" : "icon",
        marked: hasRecommended,
        className,
      })}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 aria-hidden className="motion-safe:animate-spin" />
      ) : (
        <SendIcon aria-hidden />
      )}
      {showText && !isLoading && <span>{hasRecommended ? "Recommended" : "Recommend"}</span>}
    </button>
  );
}
