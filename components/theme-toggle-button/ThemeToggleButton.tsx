"use client";
import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import styles from "@/components/chrome/chrome.module.css";

const subscribeNoop = () => () => {};

const CHOICES = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const;

export function ThemeToggleButton() {
  const { setTheme, theme, systemTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  if (!mounted) return null;

  return (
    <div role="group" aria-label="Theme" className={`${styles.scope} flex w-full flex-col gap-1`}>
      {CHOICES.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          className={styles.choice}
          aria-pressed={theme === value}
          aria-label={`Switch to ${value === "system" ? "system theme" : `${value} mode`}`}
          onClick={() => setTheme(value)}
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden />
          <span className="flex-1">{label}</span>
          {value === "system" && systemTheme && (
            <span className={styles.labelSm}>{systemTheme}</span>
          )}
        </button>
      ))}
    </div>
  );
}
