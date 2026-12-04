"use client";
import React, { useState } from "react";
import { BookMarked, Menu, Film, Tv, Bookmark, User, X } from "lucide-react";
import Link from "next/link";
import { authClient } from "../lib/auth-client";
// Using window.location for client-side redirect to avoid test env router issues
import { SettingsMenu } from "./SettingsMenu";
import { ProfilePopover } from "./profile-drawer";
import { SearchBar } from "@/components/search/SearchBar";
import { Drawer } from "vaul";


export default function Navbar() {
  const { data: session } = authClient.useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isGuest = Boolean(session?.user?.isAnonymous);
  // A Guest has only a placeholder address, so show a label instead of it.
  const profileUser = session?.user && {
    name: session.user.name || "User",
    email: isGuest ? "Temporary demo Guest" : session.user.email || "",
    image: session.user.image || undefined,
  };
  // no router hook needed

  const handleSignOut = async () => {
    await authClient.signOut();
    if (typeof window !== "undefined") {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload drops cached client state after sign-out
      window.location.href = "/";
    }
  };

  // The navbar uses a solid background and high z-index to ensure the global GridBg does not show through.
  // This preserves visual separation and clarity per design requirements.
  return (
    <div className="border-b px-4 bg-background z-30 relative">
      <div className="flex items-center justify-between mx-auto max-w-4xl h-16">
        {/* Left: Logo */}
        <div className="flex items-center gap-2 flex-1">
          <Link href="/" className="flex items-center gap-2">
            <BookMarked className="h-6 w-6" />
            <span className="font-bold">Queue Hub.</span>
          </Link>
          {isGuest && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground">
              Demo
            </span>
          )}
          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center">
            <Link href="/trending/movies" className="font-medium ml-4">
              Trending Movies
            </Link>
            <Link href="/trending/tv-server" className="font-medium ml-2">
              Trending TV
            </Link>
            <Link href="/watch-list" className="font-medium ml-2">
              Watch List
            </Link>
          </div>
        </div>
        {/* Right: SearchBar always visible, Settings/Profile/Hamburger */}
        <div className="flex items-center gap-4">
          <SearchBar />
          <div className="hidden md:flex items-center gap-4">
            <SettingsMenu />
            {isGuest && (
              <Link href="/sign-up" className="text-sm font-medium text-primary hover:underline">
                Save your list
              </Link>
            )}
            {profileUser ? (
              <ProfilePopover user={profileUser} onSignOut={handleSignOut} />
            ) : (
              <Link
                href="/sign-in"
                className="inline-block rounded-md px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90"
              >
                Sign In
              </Link>
            )}
          </div>
          {/* Hamburger for mobile */}
          <button
            className="md:hidden p-3 rounded-full bg-muted hover:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="h-7 w-7" />
          </button>
        </div>
      </div>
      {/* Mobile Drawer */}
      {/*
        Z-INDEX LAYERING SYSTEM:
        --z-drawer-overlay: 100; // Drawer overlay, sits below drawer content
        --z-drawer-content: 101; // Drawer content, must be above overlay and below select dropdown
        See globals.css for variable definitions. Adjust as needed for global consistency.
      */}
      <Drawer.Root open={drawerOpen} onOpenChange={setDrawerOpen} shouldScaleBackground={false}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/40 z-[var(--z-drawer-overlay,100)]" />
          <Drawer.Content
            className="fixed top-0 right-0 h-full w-[75%] max-w-xs bg-background shadow-lg z-[var(--z-drawer-content,101)] p-6"
            id="mobile-menu"
            aria-label="Mobile navigation menu"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex flex-col gap-6 h-full">
              {/* Drawer header with close button */}
              <div className="flex justify-between items-center border-b pb-3">
                <h2 className="text-lg font-semibold">Menu</h2>
                <button
                  className="p-2 rounded-full hover:bg-muted"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {/* Scrollable content area */}
              <div
                className="flex-1 overflow-y-auto"
                role="region"
                aria-label="Scrollable navigation links"
              >
                <div className="flex flex-col gap-4 mb-4">
                  <Link href="/trending/movies" className="flex items-center gap-2 font-medium" onClick={() => setDrawerOpen(false)}>
                    <Film className="h-5 w-5" />
                    Trending Movies
                  </Link>
                  <Link href="/trending/tv-server" className="flex items-center gap-2 font-medium" onClick={() => setDrawerOpen(false)}>
                    <Tv className="h-5 w-5" />
                    Trending TV
                  </Link>
                  <Link href="/watch-list" className="flex items-center gap-2 font-medium" onClick={() => setDrawerOpen(false)}>
                    <Bookmark className="h-5 w-5" />
                    Watch List
                  </Link>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <SettingsMenu />
                </div>
              </div>

              {isGuest && (
                <Link
                  href="/sign-up"
                  className="text-sm font-medium text-primary hover:underline"
                  onClick={() => setDrawerOpen(false)}
                >
                  Save your list
                </Link>
              )}
              {profileUser ? (
                <ProfilePopover
                  user={profileUser}
                  onSignOut={() => {
                    handleSignOut();
                    setDrawerOpen(false);
                  }}
                />
              ) : (
                <Link
                  href="/sign-in"
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90"
                  onClick={() => setDrawerOpen(false)}
                >
                  <User className="h-5 w-5" />
                  Sign In
                </Link>
              )}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
