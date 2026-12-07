"use client";
import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { Avatar } from "@/components/ui/avatar";
import styles from "@/components/chrome/chrome.module.css";

export function ProfilePopover({
  user,
  onSignOut,
}: {
  user: { name: string; email: string; image?: string };
  onSignOut: () => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={styles.iconButton} aria-label="Open profile">
          <Avatar
            src={user.image}
            alt={user.name}
            fallback={user.name?.[0]?.toUpperCase() || "U"}
            className="h-8 w-8 rounded-none bg-bench-ink font-extrabold text-bench-ground"
          />
        </button>
      </PopoverTrigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={8}
          className={`${styles.scope} ${styles.popover} flex w-72 flex-col gap-3`}
        >
          <div className="min-w-0">
            <div className="truncate text-lg font-semibold">{user.name}</div>
            <div className="truncate text-sm text-bench-muted">{user.email}</div>
          </div>
          <button type="button" onClick={onSignOut} className={`${styles.ghost} w-full`}>
            Sign Out
          </button>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </Popover>
  );
}
