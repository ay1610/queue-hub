import * as React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MediaTrailerDialogProps {
  trailer?: {
    key: string;
    name: string;
  };
}

/**
 * Renders a button that opens a modal dialog to play a YouTube trailer for any media type.
 * @param trailer - The trailer object with YouTube key and name.
 */
export function MediaTrailerDialog({ trailer }: MediaTrailerDialogProps) {
  if (!trailer) return null;
  return (
    <Dialog modal>
      <DialogTrigger asChild>
        <Button
          className={cn(
            "h-11 gap-2 rounded-none px-5 text-sm font-extrabold uppercase tracking-[0.1em] shadow-none",
            "[font-variation-settings:'wdth'_72]"
          )}
        >
          <PlayIcon size={18} />
          Watch trailer
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="!w-[92vw] md:!w-[75vw] !max-w-none gap-0 rounded-none border-2 border-bench-frame-line bg-black p-0 shadow-none"
      >
        <VisuallyHidden>
          <DialogTitle>{trailer.name || "Trailer"}</DialogTitle>
        </VisuallyHidden>
        <div className="flex items-center justify-end bg-bench-frame-line px-3 py-1">
          <DialogClose className="px-2 py-1 text-sm font-extrabold uppercase tracking-[0.1em] text-white [font-variation-settings:'wdth'_72] hover:text-bench-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bench-cobalt">
            Close
          </DialogClose>
        </div>
        <div className="relative aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
            title={trailer.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute top-0 left-0 h-full w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
