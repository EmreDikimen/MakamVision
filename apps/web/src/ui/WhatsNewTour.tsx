/**
 * The one-time tour of the phone's new layout (owner, 2026-11-29, after the `ui-simplify` review).
 *
 * Three steps, each a spotlight on one control with a sentence under it: the docked play bar, ⚙,
 * and the Düzenle tab. The page dims; the spotlight GLIDES from one target to the next and its gold
 * ring pulses. "Geç" ends it at any step, Esc too.
 *
 * ⭐ WHO SEES WHAT (owner's choice): everyone, once — but in two voices. A reader whose browser
 * already held a stored page when the app opened has used the OLD layout, so they are told
 * "Arayüz yenilendi"; anyone else gets "Kısa bir tanıtım" with the same three steps.
 * ⭐ WHEN: the first time a score is on the phone's Nota tab and no prompt is open (the makam or
 * voice question goes first) — the three things it points at do not exist before that.
 *
 * ⚠ Phone only. The play bar is docked and ⚙ lives inside it only there (`TransportBar`'s `dock`);
 * on a wide window there is nothing to point at, so nothing is shown and nothing is remembered.
 * ⚠ NEVER under automation (`navigator.webdriver`) or in a render job: its backdrop would swallow
 * every click a check makes, exactly like a modal — `?tour=1` forces it for a manual look, and
 * `?tour=0` marks it seen.
 * ⚠ "Seen" is ONE localStorage key, written when the tour ends however it ends. Every access is
 * wrapped: a private window THROWS on storage, and then the tour simply does not show.
 *
 * DOM contract: `#tour[data-tour-kind="returning"|"new"][data-step]`, `#tour-next`, `#tour-skip`.
 */
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { TR } from "./strings";

/** Bump the suffix to show a future tour to people who have seen this one. */
const SEEN_KEY = "kvTourSeen.2026-11";

const STEPS = [
  { target: "#transport-pinned", text: TR.tour.stepBar },
  { target: "#pitch-toggle", text: TR.tour.stepSettings },
  { target: '[data-tab-id="duzenle"]', text: TR.tour.stepEdit },
] as const;

/** Read once, at load: the URL override, then the stored flag. */
function initiallySeen(): boolean {
  try {
    const flag = new URLSearchParams(window.location.search).get("tour");
    if (flag === "1") return false;
    if (flag === "0") {
      localStorage.setItem(SEEN_KEY, "1");
      return true;
    }
    if (navigator.webdriver) return true;
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

function markSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* a private window: it may show again next visit, which is harmless */
  }
}

/** The card's side margin — `.kv-tour__card` in app.css says the same 16px. */
const CARD_INSET = 16;

type Box = { top: number; left: number; width: number; height: number };

function boxOf(selector: string): Box | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  const pad = 6;
  return { top: r.top - pad, left: r.left - pad, width: r.width + pad * 2, height: r.height + pad * 2 };
}

export function WhatsNewTour({
  ready,
  returning,
}: {
  /** True while the conditions hold: phone, Nota tab, a score, not editing, not full screen. */
  ready: boolean;
  /** The browser held a stored page when the app opened — this reader knew the old layout. */
  returning: boolean;
}) {
  const [seen, setSeen] = useState(initiallySeen);
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [box, setBox] = useState<Box | null>(null);

  // Start once the page is quiet: `ready`, and no dialog (the makam / voice prompts) on screen.
  // Polled rather than wired to each prompt's state, so a new prompt cannot be forgotten here.
  useEffect(() => {
    if (seen || active || !ready) return;
    const id = window.setInterval(() => {
      if (document.querySelector('[role="dialog"]')) return;
      if (!boxOf(STEPS[0].target)) return;
      window.clearInterval(id);
      setActive(true);
    }, 700);
    return () => window.clearInterval(id);
  }, [seen, active, ready]);

  const end = useCallback(() => {
    markSeen();
    setSeen(true);
    setActive(false);
  }, []);

  // Leaving the Nota tab mid-tour ends it: its targets are gone, and it has been seen.
  useEffect(() => {
    if (active && !ready) end();
  }, [active, ready, end]);

  // Where the spotlight sits, kept in step with the target (rotation, the sheet's own resizes).
  useLayoutEffect(() => {
    if (!active) return;
    const place = () => setBox(boxOf(STEPS[step]!.target));
    place();
    window.addEventListener("resize", place);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    const el = document.querySelector(STEPS[step]!.target);
    if (el && ro) ro.observe(el);
    return () => {
      window.removeEventListener("resize", place);
      ro?.disconnect();
    };
  }, [active, step]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, end]);

  if (!active || !box) return null;

  const last = step === STEPS.length - 1;
  const vh = window.innerHeight;
  // Every target sits low on the screen, so the card goes ABOVE the spotlight; the arrow points
  // down at it. Clamped so the card never leaves the top of a short (landscape) screen.
  const cardBottom = Math.max(vh - box.top + 14, 0);
  const arrowLeft = Math.min(Math.max(box.left + box.width / 2, 28), window.innerWidth - 28);

  return (
    <div
      id="tour"
      className="kv-tour"
      data-tour-kind={returning ? "returning" : "new"}
      data-step={step + 1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-title"
    >
      {/* The spotlight: a box over the target whose huge shadow IS the dimmed page. */}
      <div
        className="kv-tour__spot"
        style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
        aria-hidden="true"
      />
      <div className="kv-tour__card" style={{ bottom: cardBottom }} key={step}>
        <p className="kv-tour__kicker">
          <span id="tour-title">{returning ? TR.tour.titleReturning : TR.tour.titleNew}</span>
          <span className="kv-tour__count">{TR.tour.count(step + 1, STEPS.length)}</span>
        </p>
        <p className="kv-tour__text">{STEPS[step]!.text}</p>
        <div className="kv-tour__actions">
          {!last && (
            <button id="tour-skip" type="button" className="kv-btn kv-btn--ghost" onClick={end}>
              {TR.tour.skip}
            </button>
          )}
          <button
            id="tour-next"
            type="button"
            className="kv-btn kv-btn--primary"
            onClick={() => (last ? end() : setStep((s) => s + 1))}
            autoFocus
          >
            {last ? TR.tour.done : TR.tour.next}
          </button>
        </div>
        <span className="kv-tour__arrow" style={{ left: arrowLeft - CARD_INSET }} aria-hidden="true" />
      </div>
    </div>
  );
}
