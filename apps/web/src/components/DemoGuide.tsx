"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { LINKS } from "@/lib/links";

const SEEN_KEY = "kairo-demo-intro";

/**
 * The demo badge, as a button that explains the demo and the honest way to use
 * Kairo with real money: run your own copy on your own Zerodha account. The live
 * desk is private to its owner, so it is shown as that, not as a place to sign in.
 */
export function DemoBadge({ menuRef, readOnly }: { menuRef: RefObject<HTMLDetailsElement | null>; readOnly: boolean }) {
  return (
    <details className="menu demo-menu" ref={menuRef}>
      <summary className="badge badge-btn" aria-label="About this demo">Demo</summary>
      <div className="menu-panel demo-panel">
        <p className="h3" style={{ margin: 0 }}>You’re in the demo</p>
        <p className="muted" style={{ margin: 0 }}>
          A sample portfolio with real NSE market data.{readOnly ? " Change anything you like: nothing is saved." : ""}
        </p>
        <div className="demo-cta">
          <p className="label" style={{ margin: 0 }}>Have a Zerodha account?</p>
          <p className="muted" style={{ margin: 0 }}>
            Run your own Kairo on it. Zerodha’s free Kite API plan is enough, and your holdings stay between you and Zerodha.
          </p>
          <a className="btn btn-primary" href={LINKS.guide} target="_blank" rel="noopener noreferrer">
            Run your own <span aria-hidden>↗</span>
          </a>
        </div>
        <p className="sub" style={{ margin: 0 }}>
          <a className="demo-live" href={LINKS.live} target="_blank" rel="noopener noreferrer">kairo.bhavyladani.in <span aria-hidden>↗</span></a> is the
          owner’s live desk, private to one Zerodha account.
        </p>
      </div>
    </details>
  );
}

/** A one-line intro on a visitor's first demo visit. Closing it is remembered on this device. */
export function DemoIntro({ onMore }: { onMore: () => void }) {
  const [show, setShow] = useState(false);
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    try {
      setShow(localStorage.getItem(SEEN_KEY) !== "1");
    } catch {
      setShow(true);
    }
  }, []);
  if (!show) return null;
  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* storage blocked: it will show again next visit, which is fine */
    }
  };
  return (
    <div className="notice demo-intro" role="note">
      <span>
        <strong>Demo:</strong> a sample portfolio with real NSE prices.{" "}
        <button type="button" className="link-btn" onClick={onMore}>Use Kairo with your own Zerodha account</button>
      </span>
      <button type="button" className="btn-quiet" aria-label="Close" onClick={close}>✕</button>
    </div>
  );
}
