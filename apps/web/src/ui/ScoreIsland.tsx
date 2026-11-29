/**
 * The floating island over the score — the phone's head for a piece (owner, 2026-11-29: design
 * "Ü3" on the review canvas). It replaces the score card's head on a phone: no title box, the score
 * starts at the top, and the page's engraved header is the title (tap it to rename — `SheetView`'s
 * `heading.onEdit`).
 *
 *   [ ♫ Nota | ⌂ Enstrüman ]   Uşşak · Sofyan · 3:00   [ ⋯ ]
 *
 *  - The view switch carries `#view-sheet` / `#view-instrument`, the ids the checks click; the card
 *    renders no switch of its own on a phone (`ScoreCard`'s `bare`), so each id stays single.
 *  - LABELS beside the icons until the reader first scrolls, ever (`kvIslandLabels` in
 *    localStorage): an icon alone is a guess the first time; after that it is a habit.
 *  - Scrolled down, the island COLLAPSES to two small pills (the switch, and the icons) so the music shows
 *    between them. `data-collapsed` is the state.
 *  - The right end: download (PNG or PDF) and full screen, as icons — no ⋯ menu (owner,
 *    2026-11-29). Renaming is the engraved title itself (tap it; a small pencil says so).
 *
 * ⚠ Phone only — `App` mounts it where `isPhone`; a wide window keeps the card head.
 */
import { useEffect, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { TR } from "./strings";
import type { ViewMode } from "./ScoreCard";

const LABELS_KEY = "kvIslandLabels";

function labelsSeen(): boolean {
  try {
    return localStorage.getItem(LABELS_KEY) === "1";
  } catch {
    return true;
  }
}

function SheetIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M3 7h18M3 11h18M3 15h18" />
      <path d="M9 18V8l8-2v10" />
      <circle cx="7.5" cy="18" r="1.6" />
      <circle cx="15.5" cy="16" r="1.6" />
    </svg>
  );
}

function InstrumentIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18h18L14 6H3z" />
      <path d="M6 9h9M6 12h11M6 15h13" />
    </svg>
  );
}

export function ScoreIsland({
  viewMode,
  onViewMode,
  meta,
  onExport,
  onFullScreen,
}: {
  viewMode: ViewMode;
  onViewMode: (v: ViewMode) => void;
  /** "Uşşak · Sofyan · 3:00" — the line the card head used to carry. */
  meta: string;
  onExport: (kind: "png" | "pdf") => Promise<void>;
  /** Undefined while full screen is on. */
  onFullScreen?: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [showLabels, setShowLabels] = useState(() => !labelsSeen());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  // Collapse once the page has scrolled past the engraved header; the first time that happens,
  // the labels have done their job and are retired for good.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const down = window.scrollY > 48;
      setCollapsed(down);
      if (down && showLabels) {
        setShowLabels(false);
        try {
          localStorage.setItem(LABELS_KEY, "1");
        } catch {
          /* private window: the labels simply come back next visit */
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [showLabels]);

  async function save(kind: "png" | "pdf") {
    setSaveError(false);
    setSaving(true);
    try {
      await onExport(kind);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  const labels = showLabels && !collapsed;

  return (
    <div
      id="score-island"
      className="kv-island"
      data-omr="score-island"
      data-collapsed={collapsed ? "1" : undefined}
      data-labels={labels ? "1" : undefined}
    >
      <div className="kv-island__seg" role="group" aria-label={TR.island.views}>
        <button
          id="view-sheet"
          type="button"
          aria-pressed={viewMode === "sheet"}
          aria-label={TR.card.viewSheet}
          onClick={() => onViewMode("sheet")}
        >
          <SheetIcon />
          {labels && <span>{TR.card.viewSheet}</span>}
        </button>
        <button
          id="view-instrument"
          type="button"
          aria-pressed={viewMode === "instrument"}
          aria-label={TR.card.viewInstrument}
          onClick={() => onViewMode("instrument")}
        >
          <InstrumentIcon />
          {labels && <span>{TR.island.instrumentShort}</span>}
        </button>
      </div>

      <span className="kv-island__meta" data-omr="island-meta">
        {saving ? TR.card.saveBusy : saveError ? TR.card.saveFailed : meta}
      </span>

      <div className="kv-island__end">
      {/* ⭐ NO ⋯ MENU (owner, 2026-11-29): download and full screen are icons of their own on the
          island's right end. Download still asks PNG or PDF — the two are different files. */}
      <Menu.Root>
        <Menu.Trigger className="kv-island__btn" id="export-toggle" aria-label={TR.card.saveTitle} title={TR.card.saveTitle} disabled={saving}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12M7 11l5 5 5-5M4 20h16" />
          </svg>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-[60]">
            <Menu.Popup className="kv-island__menu" data-omr="save-menu">
              <Menu.Item id="export-png" className="kv-island__item" onClick={() => void save("png")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="9" cy="10" r="1.6" />
                  <path d="M21 16l-5-5-8 8" />
                </svg>
                {TR.island.png}
                <small>PNG</small>
              </Menu.Item>
              <Menu.Item id="export-pdf" className="kv-island__item" onClick={() => void save("pdf")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 3h9l4 4v14H6z" />
                  <path d="M14 3v5h5" />
                </svg>
                {TR.island.pdf}
                <small>PDF</small>
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      {onFullScreen && (
        <button
          type="button"
          id="fullscreen-on"
          className="kv-island__btn"
          aria-label={TR.mobile.fullscreen}
          title={TR.mobile.fullscreenTitle}
          onClick={onFullScreen}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
          </svg>
        </button>
      )}
      </div>
    </div>
  );
}

/**
 * The one-time "tap a bar to play from it" toast (Ü3): it replaces the permanent hint line the card
 * carried. Shown on the Nota tab's sheet view until closed; closing is remembered.
 */
const SEEK_HINT_KEY = "kvSeekHintSeen";
export function SeekHintToast({ show }: { show: boolean }) {
  const [seen, setSeen] = useState(() => {
    try {
      return localStorage.getItem(SEEK_HINT_KEY) === "1";
    } catch {
      return true;
    }
  });
  if (seen || !show) return null;
  return (
    <div className="kv-seektoast" role="status" data-omr="seek-hint">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M9 11V5a2 2 0 0 1 4 0v6" />
        <path d="M13 9a2 2 0 0 1 4 0v3a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-2.5-3.5a1.6 1.6 0 0 1 2.4-2L9 12" />
      </svg>
      <span>{TR.card.hintSheetTouch}</span>
      <button
        type="button"
        aria-label={TR.status.readNoteClose}
        onClick={() => {
          setSeen(true);
          try {
            localStorage.setItem(SEEK_HINT_KEY, "1");
          } catch {
            /* shows again next visit — harmless */
          }
        }}
      >
        ✕
      </button>
    </div>
  );
}
