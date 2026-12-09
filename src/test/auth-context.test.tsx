import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AuthContext, useAuth as stableUseAuth } from "@/contexts/auth-context";
import * as stableContextModule from "@/contexts/auth-context";
import MobileNavigation from "@/components/MobileNavigation";

const auth = vi.hoisted(() => ({
  unsubscribe: vi.fn(),
  getSession: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: {
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: auth.unsubscribe } } })),
    getSession: auth.getSession,
  } },
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.doUnmock("@/contexts/auth-context"); });

describe("stable authentication context", () => {
  it("keeps existing consumers connected when the provider module is reevaluated", async () => {
    auth.getSession.mockResolvedValue({ data: { session: null } });
    // Model refresh: reevaluate the provider, retaining its unchanged dependency.
    vi.resetModules();
    vi.doMock("@/contexts/auth-context", () => stableContextModule);
    const { AuthProvider: RefreshedProvider } = await import("@/contexts/AuthContext");
    expect(RefreshedProvider).not.toBe(AuthProvider);
    function ExistingConsumer() {
      const { loading } = useAuth();
      return <span>{loading ? "loading" : "ready"}</span>;
    }
    render(<RefreshedProvider><ExistingConsumer /></RefreshedProvider>);
    await waitFor(() => expect(screen.getByText("ready")).toBeInTheDocument());
  });

  it("keeps the existing hook export connected to the shared context", () => {
    expect(useAuth).toBe(stableUseAuth);
    function Consumer() {
      const { isAdmin } = useAuth();
      return <span>{isAdmin ? "admin" : "visitor"}</span>;
    }
    const signIn = vi.fn();
    render(<AuthContext.Provider value={{ user: null, session: null, profile: null,
      loading: false, isAdmin: true, signUp: vi.fn(), signIn, signOut: vi.fn() }}>
      <Consumer />
    </AuthContext.Provider>);
    expect(screen.getByText("admin")).toBeInTheDocument();
  });

  it("renders mobile navigation inside the real provider after session hydration and rerender", async () => {
    auth.getSession.mockResolvedValue({ data: { session: null } });
    const tree = <MemoryRouter initialEntries={["/index"]}><AuthProvider><MobileNavigation /></AuthProvider></MemoryRouter>;
    const view = render(tree);
    await waitFor(() => expect(auth.getSession).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("link", { name: "تسجيل الدخول" })).toHaveAttribute("href", "/login");
    view.rerender(tree);
    expect(screen.getByRole("navigation", { name: "التنقل الرئيسي" })).toBeInTheDocument();
    view.unmount();
    expect(auth.unsubscribe).toHaveBeenCalledTimes(1);
  });
});