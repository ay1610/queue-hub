import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SignInForm } from "@/app/(auth)/sign-in/sign-in-form";
import { vi, type Mock } from "vitest";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

vi.mock("sonner", () => ({
  toast: { loading: vi.fn(), dismiss: vi.fn(), success: vi.fn(), error: vi.fn() },
}));
vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      email: vi.fn(),
    },
  },
}));

const signInEmail = authClient.signIn.email as unknown as Mock;

function fillAndSubmit(email: string, password: string) {
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
}

describe("SignInForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the demo button above the email form", () => {
    render(<SignInForm signUpEnabled={false} />);
    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try the demo/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText(/password/i)).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByRole("button", { name: /^sign in$/i })).toBeInTheDocument();
  });

  it("does not sign anyone in on mount", () => {
    render(<SignInForm signUpEnabled={false} />);
    expect(signInEmail).not.toHaveBeenCalled();
  });

  it("does not show the demo credentials", () => {
    render(<SignInForm signUpEnabled={false} />);
    expect(screen.queryByText("demo@example.com")).not.toBeInTheDocument();
    expect(screen.queryByText("demo1234")).not.toBeInTheDocument();
  });

  it("shows validation errors when submitting an empty form", async () => {
    render(<SignInForm signUpEnabled={false} />);
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
    await waitFor(() => {
      expect(screen.getByText(/please enter valid email address/i)).toBeInTheDocument();
      expect(screen.getByText(/Password must be at least 8 characters long/i)).toBeInTheDocument();
    });
    expect(signInEmail).not.toHaveBeenCalled();
  });

  it("signs in with the typed credentials and reports success", async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null });
    render(<SignInForm signUpEnabled={false} />);
    fillAndSubmit("john@mail.com", "password123");
    await waitFor(() => {
      expect(signInEmail).toHaveBeenCalledWith(
        { email: "john@mail.com", password: "password123", callbackURL: "/" },
        undefined
      );
      expect(toast.success).toHaveBeenCalledWith("Signed in! Redirecting...", expect.any(Object));
    });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("signs into the shared demo account with one click", async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null });
    render(<SignInForm signUpEnabled={false} />);
    fireEvent.click(screen.getByRole("button", { name: /try the demo/i }));
    await waitFor(() => {
      expect(signInEmail).toHaveBeenCalledTimes(1);
      expect(signInEmail).toHaveBeenCalledWith(
        { email: "demo@example.com", password: "demo1234", callbackURL: "/" },
        undefined
      );
      expect(toast.success).toHaveBeenCalledWith("Signed in! Redirecting...", expect.any(Object));
    });
  });

  it("shows exactly one error toast with the server message on a failed sign-in", async () => {
    signInEmail.mockResolvedValue({ data: null, error: { message: "Invalid email or password" } });
    render(<SignInForm signUpEnabled={false} />);
    fillAndSubmit("john@mail.com", "password123");
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledTimes(1);
    });
    expect(toast.error).toHaveBeenCalledWith("Invalid email or password", expect.any(Object));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("falls back to a generic message when the error has no message", async () => {
    signInEmail.mockResolvedValue({ data: null, error: {} });
    render(<SignInForm signUpEnabled={false} />);
    fillAndSubmit("john@mail.com", "password123");
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledTimes(1);
    });
    expect(toast.error).toHaveBeenCalledWith(
      "Failed to sign in. Please try again.",
      expect.any(Object)
    );
  });

  it("shows exactly one error toast when the demo sign-in fails", async () => {
    signInEmail.mockResolvedValue({ data: null, error: { message: "Invalid email or password" } });
    render(<SignInForm signUpEnabled={false} />);
    fireEvent.click(screen.getByRole("button", { name: /try the demo/i }));
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledTimes(1);
    });
  });

  it("hides the sign-up link when sign-up is disabled", () => {
    render(<SignInForm signUpEnabled={false} />);
    expect(screen.queryByRole("link", { name: /sign up/i })).not.toBeInTheDocument();
  });

  it("shows the sign-up link when sign-up is enabled", () => {
    render(<SignInForm signUpEnabled />);
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/sign-up");
  });
});
