"use client";
import React, { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Drawer } from "vaul";
import { authClient } from "../lib/auth-client";
import { SettingsMenu } from "./SettingsMenu";
import { ProfilePopover } from "./profile-drawer";
import { SearchBar } from "@/components/search/SearchBar";
import { Wordmark } from "@/components/chrome/wordmark";
import styles from "@/components/chrome/chrome.module.css";
import { authHref } from "@/lib/return-path";

const NAV_LINKS = [
  { href: "/trending/movies", label: "Trending Movies" },
  { href: "/trending/tv-server", label: "Trending TV" },
  { href: "/watch-list", label: "Watch List" },
] as const;

export default function Navbar() {
  const { data: session } = authClient.useSession();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const isGuest = Boolean(session?.user?.isAnonymous);
  // A Guest has only a placeholder address, so show a label instead of it.
  const profileUser = session?.user && {
    name: session.user.name || "User",
    email: isGuest ? "Temporary demo Guest" : session.user.email || "",
    image: session.user.image || undefined,
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    if (typeof window !== "undefined") {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload drops cached client state after sign-out
      window.location.href = "/";
    }
  };

  const signInHref = authHref("/sign-in", pathname);
  const signUpHref = authHref("/sign-up", pathname);

  const current = (href: string) => (pathname?.startsWith(href) ? "page" : undefined);

  return (
    <header
      className={`${styles.scope} relative z-30 border-b border-bench-frame bg-bench-ground px-[clamp(1.25rem,4vw,4rem)]`}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-3 md:flex-nowrap">
        <div className="flex flex-1 items-center gap-3 md:flex-none">
          <Wordmark />
          {isGuest && <span className={styles.tape}>Demo</span>}
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.label}
              aria-current={current(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden flex-1 md:block" />

        <SearchBar className="order-last w-full md:order-none md:w-56" />

        <div className="hidden items-center gap-4 md:flex">
          <SettingsMenu />
          {isGuest && (
            <Link href={signUpHref} className={styles.label}>
              Save your list
            </Link>
          )}
          {profileUser ? (
            <ProfilePopover user={profileUser} onSignOut={handleSignOut} />
          ) : (
            <Link href={signInHref} className={styles.button}>
              Sign In
            </Link>
          )}
        </div>

        <div className="md:hidden">
          <button
            ref={menuButton}
            type="button"
            className={styles.iconButton}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="h-6 w-6" aria-hidden />
          </button>
        </div>
      </div>

      <Drawer.Root
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        direction="right"
        shouldScaleBackground={false}
        autoFocus
      >
        <Drawer.Portal>
          <Drawer.Overlay className={styles.overlay} />
          <Drawer.Content
            className={`${styles.scope} ${styles.panel}`}
            id="mobile-menu"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              menuButton.current?.focus();
            }}
          >
            <div className="flex items-center justify-between pb-4">
              <Drawer.Title className={styles.panelTitle}>Menu</Drawer.Title>
              <Drawer.Close className={styles.iconButton} aria-label="Close menu">
                <X className="h-6 w-6" aria-hidden />
              </Drawer.Close>
            </div>
            <Drawer.Description className="sr-only">
              Site navigation, settings and your account.
            </Drawer.Description>

            <nav aria-label="Mobile" className="flex flex-1 flex-col overflow-y-auto">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${styles.label} ${styles.drawerLink}`}
                  aria-current={current(link.href)}
                  onClick={() => setDrawerOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="py-3">
                <SettingsMenu />
              </div>
            </nav>

            <div className="flex flex-col gap-3 border-t border-bench-frame pt-4">
              {isGuest && (
                <Link
                  href={signUpHref}
                  className={styles.label}
                  onClick={() => setDrawerOpen(false)}
                >
                  Save your list
                </Link>
              )}
              {profileUser ? (
                <>
                  <div className="min-w-0">
                    <div className="truncate text-lg font-semibold">{profileUser.name}</div>
                    <div className="truncate text-sm text-bench-muted">{profileUser.email}</div>
                  </div>
                  <button
                    type="button"
                    className={styles.ghost}
                    onClick={() => {
                      handleSignOut();
                      setDrawerOpen(false);
                    }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href={signInHref}
                  className={styles.button}
                  onClick={() => setDrawerOpen(false)}
                >
                  Sign In
                </Link>
              )}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </header>
  );
}
