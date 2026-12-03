"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

// Cloudflare Turnstile widget, loaded with next/script (no npm dependency).
// With no NEXT_PUBLIC_TURNSTILE_SITE_KEY the widget is absent and nothing waits for a token,
// which matches the server: no TURNSTILE_SECRET_KEY means the captcha plugin is off.

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme: "auto";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const scriptSrc = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const captchaHeader = "x-captcha-response";

export function useTurnstile() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [token, setToken] = useState<string | null>(null);
  const [resetCount, setResetCount] = useState(0);

  // Tokens are single use: call after every auth request to get a fresh challenge.
  const reset = useCallback(() => {
    setToken(null);
    setResetCount((count) => count + 1);
  }, []);

  const enabled = Boolean(siteKey);
  return {
    /** False while the widget has no token yet. Always true when Turnstile is off. */
    ready: !enabled || token !== null,
    /** Fetch options for the auth call: carries the token as `x-captcha-response`. */
    fetchOptions: token ? { headers: { [captchaHeader]: token } } : undefined,
    reset,
    widgetProps: { siteKey, onToken: setToken, resetCount },
  };
}

type TurnstileWidgetProps = {
  siteKey: string | undefined;
  onToken: (token: string | null) => void;
  resetCount: number;
};

export function TurnstileWidget({ siteKey, onToken, resetCount }: TurnstileWidgetProps) {
  const container = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useEffect(() => {
    const api = window.turnstile;
    if (!loaded || !siteKey || !api || !container.current) return;
    const widgetId = api.render(container.current, {
      sitekey: siteKey,
      theme: "auto",
      callback: (token) => onTokenRef.current(token),
      "expired-callback": () => onTokenRef.current(null),
      "error-callback": () => onTokenRef.current(null),
    });
    return () => api.remove(widgetId);
  }, [loaded, siteKey, resetCount]);

  if (!siteKey) return null;
  return (
    <>
      <Script src={scriptSrc} strategy="afterInteractive" onReady={() => setLoaded(true)} />
      <div ref={container} className="flex min-h-[65px] justify-center" />
    </>
  );
}
