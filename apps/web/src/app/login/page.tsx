"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { LINKS } from "@/lib/links";

const ERRORS: Record<string, string> = {
  denied: "Login was cancelled or Kite did not return a token.",
  state: "The login link expired or was tampered with. Try again.",
  forbidden: "This Kairo is private to its owner, so other Zerodha accounts can’t sign in here. You can try the demo, or run your own below.",
};

function LoginInner() {
  const error = useSearchParams()?.get("error");
  return (
    <div className="center">
      <div className="stack" style={{ maxWidth: 380, gap: 22 }}>
        <Logo height={30} />
        <div>
          <h1 style={{ fontSize: 34 }}>Your market desk<span className="stop">.</span></h1>
          <p className="muted" style={{ margin: "10px 0 0", fontSize: 14 }}>Sign in with Zerodha Kite. You stay signed in for 30 days; Zerodha asks for a quick reconnect each morning.</p>
        </div>
        {error && <p className="loss" role="alert" style={{ margin: 0 }}>{ERRORS[error] ?? "Login failed."}</p>}
        {/* A plain link, not fetch: the flow is a chain of top-level redirects. */}
        <a className="btn btn-primary" href="/api/auth/login" style={{ height: 44 }}>Sign in with Kite</a>
        <div className="login-alt">
          <p className="label" style={{ margin: 0 }}>Not the owner?</p>
          <p className="muted" style={{ margin: 0 }}>This desk is private to one Zerodha account.</p>
          <div className="row" style={{ gap: 8 }}>
            <a className="btn" href={LINKS.demo}>Try the demo</a>
            <a className="btn" href={LINKS.guide} target="_blank" rel="noopener noreferrer">Run your own <span aria-hidden>↗</span></a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  return <Suspense><LoginInner /></Suspense>;
}
