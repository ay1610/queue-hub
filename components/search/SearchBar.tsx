"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/chrome/chrome.module.css";

/**
 * SearchBar component for searching movies or TV shows.
 */
export function SearchBar({ className }: { className?: string }) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim()) {
      router.push(`/search?query=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div role="search" className={className}>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleSearch}
        placeholder="Search..."
        aria-label="Search movies and TV"
        enterKeyHint="search"
        className={styles.field}
      />
    </div>
  );
}
