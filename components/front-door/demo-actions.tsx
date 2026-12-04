"use client";

import Link from "next/link";
import { TurnstileWidget, useTurnstile } from "@/components/turnstile";
import { useTryDemo } from "@/lib/hooks/useTryDemo";
import styles from "./bench.module.css";

/** The front door's two actions. "Try the demo" is the real Guest sign-in, guarded by its own Turnstile widget. */
export function DemoActions() {
  const turnstile = useTurnstile();
  const { tryDemo, pending } = useTryDemo(turnstile);
  const busy = pending || !turnstile.ready;

  return (
    <div className={styles.actions}>
      <div className={styles.actionRow}>
        <button type="button" className={styles.primary} onClick={tryDemo} disabled={busy} aria-busy={pending}>
          {pending ? "Setting up your bench…" : "Try the demo"}
        </button>
        <Link href="/sign-in" className={styles.secondary}>
          Sign in
        </Link>
      </div>
      <p className={styles.actionNote}>No account needed. Your demo starts with a few titles already in the queue.</p>
      <TurnstileWidget {...turnstile.widgetProps} />
    </div>
  );
}
