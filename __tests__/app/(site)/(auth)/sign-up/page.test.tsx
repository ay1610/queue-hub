import React from "react";
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi, type Mock } from "vitest";
import SignUp from "@/app/(site)/(auth)/sign-up/page";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({ useRouter: vi.fn(), useSearchParams: () => search.params }));
vi.mock("sonner", () => ({
  toast: { loading: vi.fn(), dismiss: vi.fn(), success: vi.fn(), error: vi.fn() },
}));
vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signUp: {
      email: vi.fn(),
    },
  },
}));

const signUpEmail = authClient.signUp.email as unknown as Mock;

function fillAndSubmit(confirmPassword = "password123") {
  fireEvent.change(screen.getByLabelText(/name/i), { target: { value: "John Doe" } });
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "john@mail.com" } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "password123" } });
  fireEvent.change(screen.getByLabelText(/confirm password/i), {
    target: { value: confirmPassword },
  });
  fireEvent.click(screen.getByRole("button", { name: /create account/i }));
}

describe("SignUp Page", () => {
  const push = vi.fn();
  const refresh = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    search.params = new URLSearchParams();
    (useRouter as unknown as Mock).mockReturnValue({ push, refresh });
  });

  it("renders all form fields with autocomplete hints and a create-account button", () => {
    render(<SignUp />);
    expect(screen.getByLabelText(/name/i)).toHaveAttribute("autocomplete", "name");
    expect(screen.getByLabelText(/email/i)).toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText(/^password$/i)).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText(/confirm password/i)).toHaveAttribute(
      "autocomplete",
      "new-password"
    );
    expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument();
  });

  it("shows validation errors for empty fields", async () => {
    render(<SignUp />);
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => {
      expect(
        screen.getAllByText(/must be atleast|valid email address|Passwords don't match/i).length
      ).toBeGreaterThan(0);
    });
    expect(signUpEmail).not.toHaveBeenCalled();
  });

  it("shows a validation error for mismatched passwords", async () => {
    render(<SignUp />);
    fillAndSubmit("password456");
    await waitFor(() => {
      expect(screen.getByText(/Passwords don't match/i)).toBeInTheDocument();
    });
    expect(signUpEmail).not.toHaveBeenCalled();
  });

  it("creates the account and lands on the home page", async () => {
    signUpEmail.mockResolvedValue({ data: {}, error: null });
    render(<SignUp />);
    fillAndSubmit();
    await waitFor(() => {
      expect(signUpEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "john@mail.com",
          password: "password123",
          name: "John Doe",
          callbackURL: "/home",
        }),
        undefined
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Account created! Welcome to Queue Hub.",
        expect.any(Object)
      );
      expect(push).toHaveBeenCalledWith("/home");
    });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("returns to the page they came from, and ignores an unsafe next", async () => {
    signUpEmail.mockResolvedValue({ data: {}, error: null });
    search.params = new URLSearchParams({ next: "/movie/550" });
    render(<SignUp />);
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute(
      "href",
      "/sign-in?next=%2Fmovie%2F550"
    );
    fillAndSubmit();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/movie/550"));
    expect(signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({ callbackURL: "/movie/550" }),
      undefined
    );

    push.mockClear();
    signUpEmail.mockClear();
    search.params = new URLSearchParams({ next: "//evil.com" });
    cleanup();
    render(<SignUp />);
    fillAndSubmit();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/home"));
  });

  it("shows exactly one error toast with the server message on failure", async () => {
    signUpEmail.mockResolvedValue({ data: null, error: { message: "User already exists" } });
    render(<SignUp />);
    fillAndSubmit();
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledTimes(1);
    });
    expect(toast.error).toHaveBeenCalledWith("User already exists", expect.any(Object));
    expect(push).not.toHaveBeenCalled();
  });

  it("falls back to a generic message when the error has no message", async () => {
    signUpEmail.mockResolvedValue({ data: null, error: {} });
    render(<SignUp />);
    fillAndSubmit();
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledTimes(1);
    });
    expect(toast.error).toHaveBeenCalledWith(
      "Failed to create account. Please try again.",
      expect.any(Object)
    );
  });

  it("renders sign-in link", () => {
    render(<SignUp />);
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/sign-in");
  });
});
