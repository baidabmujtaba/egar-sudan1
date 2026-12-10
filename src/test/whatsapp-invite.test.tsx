import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import WhatsAppGroupInvite from "@/components/WhatsAppGroupInvite";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import AuthCallback from "@/pages/AuthCallback";
import {
  requestWhatsAppGroupInvite,
  WHATSAPP_GROUP_URL,
} from "@/lib/whatsapp-invite";

const auth = vi.hoisted(() => ({
  unsubscribe: vi.fn(),
  getSession: vi.fn(),
  getUser: vi.fn(),
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: {
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: auth.unsubscribe } } })),
    getSession: auth.getSession,
    getUser: auth.getUser,
    signUp: auth.signUp,
    signInWithPassword: auth.signInWithPassword,
  } },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  sessionStorage.clear();
});

async function renderPasswordAuth() {
  auth.getSession.mockResolvedValue({ data: { session: null } });
  let api!: ReturnType<typeof useAuth>;
  function CaptureAuth() {
    api = useAuth();
    return null;
  }
  render(<AuthProvider><CaptureAuth /><WhatsAppGroupInvite /></AuthProvider>);
  await waitFor(() => expect(auth.getSession).toHaveBeenCalledTimes(1));
  return api;
}

describe("WhatsApp group invitation", () => {
  it("opens the exact group link and can be dismissed", async () => {
    render(<WhatsAppGroupInvite />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    act(() => requestWhatsAppGroupInvite());
    expect(screen.getByRole("link", { name: "الانضمام إلى المجموعة" })).toHaveAttribute("href", WHATSAPP_GROUP_URL);
    fireEvent.click(screen.getByRole("button", { name: "لاحقاً" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("appears after a successful password sign-in", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null });
    const api = await renderPasswordAuth();
    await act(() => api.signIn("0912345678", "password"));
    expect(screen.getByRole("link", { name: "الانضمام إلى المجموعة" })).toHaveAttribute("href", WHATSAPP_GROUP_URL);
  });

  it("appears after successful account creation", async () => {
    auth.signUp.mockResolvedValue({ error: null });
    const api = await renderPasswordAuth();
    await act(() => api.signUp("0912345678", "password", "مستخدم تجريبي", "0912345678"));
    expect(screen.getByRole("link", { name: "الانضمام إلى المجموعة" })).toBeInTheDocument();
  });

  it("does not appear after a rejected password sign-in", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new Error("Invalid credentials") });
    const api = await renderPasswordAuth();
    await expect(api.signIn("0912345678", "wrong")).rejects.toThrow("Invalid credentials");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("appears after a verified social sign-in callback", async () => {
    auth.getUser.mockResolvedValue({ data: { user: { id: "social-user" } }, error: null });
    render(<MemoryRouter><AuthCallback /><WhatsAppGroupInvite /></MemoryRouter>);
    await waitFor(() => expect(screen.getByRole("link", { name: "الانضمام إلى المجموعة" })).toHaveAttribute("href", WHATSAPP_GROUP_URL));
  });
});
