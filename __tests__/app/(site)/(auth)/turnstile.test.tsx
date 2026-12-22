import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi, type Mock } from "vitest";
import { useRouter } from "next/navigation";
import { SignInForm } from "@/app/(site)/(auth)/sign-in/sign-in-form";
import SignUp from "@/app/(site)/(auth)/sign-up/page";
import { authClient } from "@/lib/auth-client";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("sonner", () => ({
  toast: { loading: vi.fn(), dismiss: vi.fn(), success: vi.fn(), error: vi.fn() },
}));
// Stand in for Cloudflare's script: it is "ready" as soon as it mounts.
vi.mock("next/script", () => ({
  default: function MockScript({ onReady }: { onReady?: () => void }) {
    React.useEffect(() => onReady?.(), [onReady]);
    return null;
  },
}));
vi.mock("@/lib/auth-client", () => ({
  authClient: { signIn: { email: vi.fn(), anonymous: vi.fn() }, signUp: { email: vi.fn() } },
}));

const signInAnonymous = authClient.signIn.anonymous as unknown as Mock;
const signUpEmail = authClient.signUp.email as unknown as Mock;

type RenderOptions = { callback: (token: string) => void; "expired-callback": () => void };
let widgets: RenderOptions[] = [];
const render_ = vi.fn((_el: HTMLElement, options: RenderOptions) => {
  widgets.push(options);
  return `widget-${widgets.length}`;
});
const remove = vi.fn();

// The widget the user sees is the latest one rendered. It issues a token when solved.
const solveChallenge = (token: string) => act(() => widgets[widgets.length - 1].callback(token));

describe("Turnstile on the auth forms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    widgets = [];
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    window.turnstile = { render: render_, remove };
    (useRouter as unknown as Mock).mockReturnValue({ push: vi.fn(), refresh: vi.fn() });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.turnstile;
  });

  describe("sign-in", () => {
    it("keeps both sign-in buttons disabled until the challenge is solved", async () => {
      render(<SignInForm signUpEnabled={false} />);
      await waitFor(() => expect(widgets).toHaveLength(1));
      expect(screen.getByRole("button", { name: /try the demo/i })).toBeDisabled();
      expect(screen.getByRole("button", { name: /^sign in$/i })).toBeDisabled();

      solveChallenge("token-1");
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /try the demo/i })).toBeEnabled();
        expect(screen.getByRole("button", { name: /^sign in$/i })).toBeEnabled();
      });
    });

    it("sends the token as x-captcha-response when trying the demo", async () => {
      signInAnonymous.mockResolvedValue({ data: {}, error: null });
      render(<SignInForm signUpEnabled={false} />);
      await waitFor(() => expect(widgets).toHaveLength(1));
      solveChallenge("token-1");
      await waitFor(() =>
        expect(screen.getByRole("button", { name: /try the demo/i })).toBeEnabled()
      );

      fireEvent.click(screen.getByRole("button", { name: /try the demo/i }));
      await waitFor(() => expect(signInAnonymous).toHaveBeenCalledTimes(1));
      expect(signInAnonymous.mock.calls[0][1]).toEqual({
        headers: { "x-captcha-response": "token-1" },
      });
    });

    it("asks for a fresh challenge after each attempt, because tokens are single use", async () => {
      signInAnonymous.mockResolvedValue({
        data: null,
        error: { message: "Invalid email or password" },
      });
      render(<SignInForm signUpEnabled={false} />);
      await waitFor(() => expect(widgets).toHaveLength(1));
      solveChallenge("token-1");
      await waitFor(() =>
        expect(screen.getByRole("button", { name: /try the demo/i })).toBeEnabled()
      );

      fireEvent.click(screen.getByRole("button", { name: /try the demo/i }));
      await waitFor(() => expect(widgets).toHaveLength(2));
      expect(screen.getByRole("button", { name: /try the demo/i })).toBeDisabled();
    });

    it("disables the buttons again when the token expires", async () => {
      render(<SignInForm signUpEnabled={false} />);
      await waitFor(() => expect(widgets).toHaveLength(1));
      solveChallenge("token-1");
      await waitFor(() => expect(screen.getByRole("button", { name: /^sign in$/i })).toBeEnabled());

      act(() => widgets[0]["expired-callback"]());
      await waitFor(() =>
        expect(screen.getByRole("button", { name: /^sign in$/i })).toBeDisabled()
      );
    });
  });

  describe("sign-up", () => {
    it("blocks submit until solved, then sends the token as x-captcha-response", async () => {
      signUpEmail.mockResolvedValue({ data: {}, error: null });
      render(<SignUp />);
      await waitFor(() => expect(widgets).toHaveLength(1));
      expect(screen.getByRole("button", { name: /create account/i })).toBeDisabled();

      solveChallenge("token-2");
      await waitFor(() =>
        expect(screen.getByRole("button", { name: /create account/i })).toBeEnabled()
      );

      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: "John Doe" } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "john@mail.com" } });
      fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "password123" } });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: "password123" },
      });
      fireEvent.click(screen.getByRole("button", { name: /create account/i }));

      await waitFor(() => expect(signUpEmail).toHaveBeenCalledTimes(1));
      expect(signUpEmail.mock.calls[0][1]).toEqual({
        headers: { "x-captcha-response": "token-2" },
      });
    });
  });

  describe("without a site key", () => {
    it("renders no widget and does not hold the buttons back", () => {
      vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
      render(<SignInForm signUpEnabled={false} />);
      expect(render_).not.toHaveBeenCalled();
      expect(screen.getByRole("button", { name: /try the demo/i })).toBeEnabled();
      expect(screen.getByRole("button", { name: /^sign in$/i })).toBeEnabled();
    });
  });
});
