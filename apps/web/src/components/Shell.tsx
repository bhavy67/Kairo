"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { api, ApiError, type Me } from "@/lib/api";
import { IconMarkets, IconPlan, IconPortfolio, IconSignOut, IconToday, IconWatch } from "./Icons";
import { CommandPalette } from "./CommandPalette";
import { DemoBadge, DemoIntro } from "./DemoGuide";
import { Logo } from "./Logo";
import { Loading } from "./States";
import { ThemeToggle } from "./ThemeToggle";

export const NAV = [
  { href: "/", label: "Today", Icon: IconToday, match: (p: string) => p === "/" },
  { href: "/portfolio", label: "Portfolio", Icon: IconPortfolio, match: (p: string) => p.startsWith("/portfolio") },
  { href: "/plan", label: "Plan", Icon: IconPlan, match: (p: string) => p.startsWith("/plan") },
  { href: "/markets", label: "Markets", Icon: IconMarkets, match: (p: string) => p.startsWith("/markets") },
  { href: "/watch", label: "Watch", Icon: IconWatch, match: (p: string) => p.startsWith("/watch") },
];

/** Desktop nav with an ink pill that slides to the active item. */
function TopNav({ pathname }: { pathname: string }) {
  const ref = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const active = NAV.findIndex((n) => n.match(pathname));

  useLayoutEffect(() => {
    const el = ref.current?.querySelectorAll<HTMLAnchorElement>("a")[active];
    setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
  }, [active]);

  return (
    <nav className="nav" aria-label="Primary" ref={ref}>
      <span className="nav-pill" aria-hidden style={{ transform: `translateX(${pill?.x ?? 0}px)`, width: pill?.w ?? 0, opacity: pill ? 1 : 0 }} />
      {NAV.map((n, i) => (
        <Link key={n.href} href={n.href} aria-current={i === active ? "page" : undefined}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  return (
    <nav className="bottombar" aria-label="Primary">
      {NAV.map(({ href, label, Icon, match }) => (
        <Link key={href} href={href} aria-current={match(pathname) ? "page" : undefined}>
          <span className="ic"><Icon /></span>
          {label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Closes a <details> menu the way people expect a popover to close: on a click or
 * tap anywhere outside it, on Escape (returning focus to its toggle), and when the
 * page changes. Native <details> only closes when its own summary is clicked.
 */
function useDismissable(ref: RefObject<HTMLDetailsElement | null>, pathname: string) {
  useEffect(() => {
    const close = () => ref.current?.removeAttribute("open");
    const onPointer = (e: PointerEvent) => {
      const el = ref.current;
      if (el?.open && !el.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      const el = ref.current;
      if (e.key === "Escape" && el?.open) {
        close();
        el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref]);

  // Navigating away (including from a menu item) closes it too.
  useEffect(() => {
    ref.current?.removeAttribute("open");
  }, [ref, pathname]);
}

/** "Change name" in the account menu: the broker's legal name cannot say which word is the first name. */
function NameEditor({ name, legalName }: { name: string; legalName: string }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(next: string) {
    setSaving(true);
    setError(null);
    try {
      const { name: shown } = await api.setName(next);
      qc.setQueryData<Me>(["me"], (m) => (m?.user ? { ...m, user: { ...m.user, name: shown } } : m));
      setEditing(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save the name.");
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <button role="menuitem" type="button" onClick={() => { setValue(name); setEditing(true); }}>
        Change name
      </button>
    );
  }
  return (
    <form
      className="name-edit"
      onSubmit={(e) => {
        e.preventDefault();
        void save(value);
      }}
    >
      <label className="label" htmlFor="display-name">Name shown in Kairo</label>
      <input
        id="display-name"
        className="input plain"
        value={value}
        maxLength={40}
        autoFocus
        autoComplete="name"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          // Escape cancels the edit instead of closing the whole menu.
          if (e.key === "Escape") { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setEditing(false); }
        }}
      />
      {legalName && legalName !== value.trim() && <span className="sub">On your Kite account: {legalName}</span>}
      {error && <span className="sub loss" role="alert">{error}</span>}
      <div className="row" style={{ gap: 8 }}>
        <button type="submit" className="btn btn-primary" disabled={saving || !value.trim()}>Save</button>
        <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
      </div>
    </form>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const qc = useQueryClient();
  const onLogin = pathname === "/login";
  const me = useQuery({ queryKey: ["me"], queryFn: api.me, enabled: !onLogin });

  const [palette, setPalette] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setPalette((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unauthenticated = me.error instanceof ApiError && me.error.status === 401;
  useEffect(() => {
    if (unauthenticated) router.replace("/login");
  }, [unauthenticated, router]);

  const account = useRef<HTMLDetailsElement>(null);
  useDismissable(account, pathname);
  const demoMenu = useRef<HTMLDetailsElement>(null);
  useDismissable(demoMenu, pathname);

  if (onLogin) return <main className="shell">{children}</main>;

  async function logout(everywhere: boolean) {
    await (everywhere ? api.logoutAll() : api.logout());
    qc.clear();
    router.replace("/login");
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-in">
          <Link href="/" className="brand" aria-label="Kairo home">
            <Logo height={20} />
          </Link>
          <TopNav pathname={pathname} />
          <div className="tools">
            <button type="button" className="search-btn" onClick={() => setPalette(true)} aria-label="Search (⌘K)">
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="9" cy="9" r="5.5" /><path d="m13 13 4 4" /></svg>
              <span className="t">Search</span>
              <kbd>⌘K</kbd>
            </button>
            {me.data?.mode === "demo" && <DemoBadge menuRef={demoMenu} readOnly={me.data.readOnly} />}
            <ThemeToggle />
            {me.data?.mode === "kite" && (
              <details className="who menu" ref={account}>
                <summary aria-label="Account">
                  <span className="name">{me.data.user?.name}</span>
                  <span className="initial" aria-hidden>{me.data.user?.name?.[0] ?? "·"}</span>
                  <span className={`kite-dot ${me.data.kite?.connected ? "on" : ""}`} title={me.data.kite?.connected ? "Kite connected" : "Kite disconnected"} />
                </summary>
                <div className="menu-panel" role="menu">
                  <p className="sub" style={{ margin: "0 0 6px" }}>
                    {me.data.kite?.connected ? "Kite connected until 6 AM" : "Kite disconnected"}
                  </p>
                  <NameEditor name={me.data.user?.name ?? ""} legalName={me.data.user?.legalName ?? ""} />
                  <a role="menuitem" href="/api/auth/login">{me.data.kite?.connected ? "Refresh Kite connection" : "Reconnect Kite"}</a>
                  <button role="menuitem" type="button" onClick={() => logout(false)}>
                    <IconSignOut /> Sign out
                  </button>
                  <button role="menuitem" type="button" onClick={() => logout(true)}>Sign out on all devices</button>
                </div>
              </details>
            )}
          </div>
        </div>
      </header>
      {me.data?.mode === "demo" && me.data.readOnly && <DemoIntro onMore={() => demoMenu.current?.setAttribute("open", "")} />}
      {me.data?.mode === "kite" && me.data.kite && !me.data.kite.connected && (
        <div className="notice" role="status">
          <span>Kite is disconnected. Holdings are from your last sync, valued at the latest NSE close and fund NAVs.</span>
          <a href="/api/auth/login" className="btn">Reconnect Kite</a>
        </div>
      )}
      {/* Keyed by path so each page fades in on navigation. */}
      <main key={pathname} className="page">
        {me.isSuccess ? children : <Loading rows={4} />}
      </main>
      <BottomBar pathname={pathname} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}
