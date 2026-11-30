/**
 * The ⚙ sheet's content on the PHONE (owner, 2026-11-29 — design "D" on the review canvas).
 *
 * `TransportBar` draws this instead of its three rows whenever the bar is docked. A wide window
 * keeps the rows — native selects and all — exactly as before, which is also where `smoke:editor`
 * drives `#instrument`, `#percussion-kit` and the rest; only one of the two layouts is ever mounted,
 * so every id stays single.
 *
 * What it trades for what:
 *  - Çalgı sesi: four picture cards instead of a select (there are only four voices).
 *  - Usul: a sideways strip with ALL ten usuls, each chip drawing its beat groups from the usul's own
 *    `pattern` — Aksak's long last beat is visible, which is more than a name tells a beginner.
 *  - Metronom and Usul vuruşu: two pills on one row (they were a full row each). The drum's kit and
 *    loudness appear under them only while Usul vuruşu is on (UI review item 10).
 *  - Makam: the page's own candidates as chips, plus "Tümü ›", which IS the native select
 *    (`#makam-select`) laid invisibly over the chip — the phone's own picker for 60-odd makams.
 *  - Transpozisyon stays a select (owner: "dropdown olarak kalabilir"), full width.
 *  - Arıza işaretleri: three segments instead of a select.
 * İmleci takip et is NOT here: it rides in the docked bar beside Çal / Dur.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { USULS, type MakamOption, type MakamRuleUse, makamDisplay } from "@turkish-omr/core";
import { KITS, type KitId } from "../audio/strokeKits";
import { VOICES, type VoiceId } from "../audio/instruments";
import type { VoiceStatus } from "../audio/webAudioBackend";
import type { AccidentalMode } from "../score/vexNotes";
import { MakamIntonation } from "./MakamIntonation";
import { TR } from "./strings";
import { NiceSelect } from "./kit/NiceSelect";

/** One line under the voice picker: why the chosen voice is not sounding yet, or not at all. */
export function VoiceHint({ status }: { status: VoiceStatus }) {
  const label = (id: VoiceId) => VOICES.find((v) => v.id === id)?.label ?? id;
  if (status.state === "loading")
    return (
      <small className="kv-hint">
        {status.sounding === "sine"
          ? TR.transport.voiceLoading(status.loaded, status.total, status.fromCache)
          : TR.transport.voiceSwitchHeld(status.loaded, status.total, label(status.sounding), status.fromCache)}
      </small>
    );
  if (status.state === "failed")
    return (
      <small className="kv-hint">
        {status.sounding === "sine" ? TR.transport.voiceFailed : TR.transport.voiceFailedHeld(label(status.sounding))}
      </small>
    );
  return null;
}

/** Line drawings, one per voice — stroke icons in `currentColor`, so a lit card turns them gold. */
function VoiceIcon({ id }: { id: VoiceId }) {
  const p = {
    width: 26,
    height: 26,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (id === "clarinet")
    return (
      <svg {...p}>
        <path d="M11 2h2v16l2 4H9l2-4z" />
        <path d="M15 7h1M15 10h1M15 13h1" />
      </svg>
    );
  if (id === "violin")
    return (
      <svg {...p}>
        <circle cx="12" cy="2.6" r="1.2" />
        <path d="M12 3.8V15" />
        <path d="M12 9C9 9 8 10 8.3 11.5 8.6 12.6 9.6 13 9.6 14 9.6 15 8 15.6 8 17.8 8 20.5 10 21.6 12 21.6S16 20.5 16 17.8C16 15.6 14.4 15 14.4 14 14.4 13 15.4 12.6 15.7 11.5 16 10 15 9 12 9z" />
        <path d="M10.4 15.3c-.5.7.5 1.4 0 2.1M13.6 15.3c.5.7-.5 1.4 0 2.1M10.8 18.3h2.4" />
      </svg>
    );
  if (id === "kanun")
    return (
      <svg {...p}>
        <path d="M3 18h18L14 6H3z" />
        <path d="M6 9h9M6 12h11M6 15h13" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-2" />
    </svg>
  );
}

const ACCIDENTAL_MODES: readonly [AccidentalMode, string][] = [
  ["every", TR.settings.accEvery],
  ["keysig", TR.settings.accKeysig],
  ["measure", TR.settings.accMeasure],
];

export function SettingsSheet(props: {
  open: boolean;
  canPlay: boolean;
  voice: VoiceId;
  onVoice: (v: VoiceId) => void;
  voiceStatus: VoiceStatus;
  usulName: string;
  onUsul: (v: string) => void;
  metronome: boolean;
  onMetronome: (v: boolean) => void;
  percussion: boolean;
  onPercussion: (v: boolean) => void;
  strokeCount: number;
  percussionVolume: number;
  onPercussionVolume: (v: number) => void;
  percussionKit: KitId;
  onPercussionKit: (v: KitId) => void;
  makamSlug: string;
  onMakam: (slug: string) => void;
  makamOptions: readonly MakamOption[];
  makamUsage: readonly MakamRuleUse[];
  /** The page's own candidates, best first — `detectMakam`'s guess and its alternatives. */
  makamCandidates: readonly string[];
  transpose: number;
  transposeOptions: readonly (readonly [number, string])[];
  onTranspose: (commas: number) => void;
  transposeLinked: boolean;
  onTransposeAdvanced: () => void;
  accidentalMode: AccidentalMode;
  onAccidentalMode: (m: AccidentalMode) => void;
  /** The last row — the light / dark switch. */
  extra?: ReactNode;
}) {
  const {
    open, canPlay, voice, onVoice, voiceStatus, usulName, onUsul, metronome, onMetronome, percussion,
    onPercussion, strokeCount, percussionVolume, onPercussionVolume, percussionKit, onPercussionKit,
    makamSlug, onMakam, makamOptions, makamUsage, makamCandidates, transpose, transposeOptions,
    onTranspose, transposeLinked, onTransposeAdvanced, accidentalMode, onAccidentalMode, extra,
  } = props;

  // The chosen usul scrolled into view whenever the sheet opens: with ten chips most of them start
  // off the right edge, and a selection you cannot see reads as no selection.
  const usulStrip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const strip = usulStrip.current;
    const on = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && on) strip.scrollLeft = Math.max(0, on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2);
  }, [open, usulName]);

  const usul = USULS.find((u) => u.name === usulName);
  // The chips: the makam in use first, then the page's candidates; THREE at most, so "Tümü ›" is
  // still on screen at 393px (a fourth pushed it off the edge) — it has the rest.
  const chips = [...new Set([makamSlug, ...makamCandidates].filter(Boolean))].slice(0, 3);
  const drumOn = percussion && strokeCount > 0;

  return (
    <div className="kv-ss">
      <section className="kv-ss__sec" id="row-sound">
        <p className="kv-ss__h">{TR.transport.voice}</p>
        <div className="kv-ss__strip" role="group" aria-label={TR.transport.voice}>
          {VOICES.map((v) => (
            <button
              key={v.id}
              type="button"
              className="kv-ss__card"
              aria-pressed={voice === v.id}
              data-voice={v.id}
              disabled={!canPlay}
              onClick={() => onVoice(v.id)}
            >
              <VoiceIcon id={v.id} />
              {v.id === "sine" ? TR.settings.voiceDefault : v.label}
            </button>
          ))}
        </div>
        <div id="voice-field" data-instrument={voice} data-voice-state={voiceStatus.state}>
          <VoiceHint status={voiceStatus} />
        </div>
      </section>

      <section className="kv-ss__sec" id="row-rhythm">
        <p className="kv-ss__h">
          {TR.transport.usul}
          {usul && (
            <b>
              {usul.label} · {usul.num}/{usul.den}
            </b>
          )}
        </p>
        <div className="kv-ss__strip" ref={usulStrip} role="group" aria-label={TR.transport.usul}>
          {USULS.map((u) => (
            <button
              key={u.name}
              type="button"
              className="kv-ss__chip"
              aria-pressed={u.name === usulName}
              data-usul={u.name}
              disabled={!canPlay}
              onClick={() => onUsul(u.name)}
            >
              <span>{u.label}</span>
              <span className="kv-ss__beats" aria-hidden="true">
                {u.pattern.map((n, i) => (
                  <i key={i} style={{ width: n * 6 }} />
                ))}
              </span>
              <small>
                {u.num}/{u.den}
              </small>
            </button>
          ))}
        </div>

        <div className="kv-ss__pills">
          <label className="kv-ss__pill" data-on={metronome ? "1" : undefined}>
            <input
              type="checkbox"
              className="kv-visually-hidden"
              checked={metronome}
              disabled={!canPlay}
              onChange={(e) => onMetronome(e.target.checked)}
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 21h8l-2.5-17h-3z" />
              <path d="M12 15l5-8" />
            </svg>
            {TR.transport.metronome}
          </label>
          <label
            className="kv-ss__pill"
            data-on={drumOn ? "1" : undefined}
            title={strokeCount ? TR.transport.percussionTitle : TR.transport.percussionUnavailable}
          >
            <input
              id="percussion"
              type="checkbox"
              className="kv-visually-hidden"
              data-usul-strokes={strokeCount}
              checked={drumOn}
              disabled={!canPlay || strokeCount === 0}
              onChange={(e) => onPercussion(e.target.checked)}
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <ellipse cx="12" cy="7" rx="8" ry="3" />
              <path d="M4 7v6c0 1.7 3.6 3 8 3s8-1.3 8-3V7" />
            </svg>
            {TR.transport.percussion}
          </label>
        </div>

        {drumOn && (
          <div className="kv-ss__drum">
            <div className="kv-ss__seg" role="group" aria-label={TR.transport.percussionKit} data-percussion-kit={percussionKit}>
              {KITS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={percussionKit === k.id}
                  onClick={() => onPercussionKit(k.id)}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <input
              id="percussion-volume"
              type="range"
              min={0}
              max={200}
              step={5}
              aria-label={TR.transport.percussionVolume}
              title={TR.transport.percussionVolumeTitle}
              data-percussion-volume={percussionVolume}
              value={Math.round(percussionVolume * 100)}
              onChange={(e) => onPercussionVolume(Number(e.target.value) / 100)}
            />
          </div>
        )}
      </section>

      <section className="kv-ss__sec" id="row-pitch">
        <p className="kv-ss__h">{TR.transport.makam}</p>
        <div className="kv-ss__strip" role="group" aria-label={TR.transport.makam}>
          {chips.map((m) => (
            <button
              key={m}
              type="button"
              className="kv-ss__mk"
              aria-pressed={m === makamSlug}
              data-makam={m}
              disabled={!canPlay}
              onClick={() => onMakam(m)}
            >
              {makamDisplay(m)}
            </button>
          ))}
          {/* "Tümü ›" IS the native select, invisible over the chip: a tap opens the phone's own
              picker with every makam — and "yok", to play as written. */}
          <label className="kv-ss__mk kv-ss__mk--all">
            {TR.settings.allMakams}
            <select
              id="makam-select"
              aria-label={TR.transport.makam}
              value={makamSlug}
              disabled={!canPlay}
              onChange={(e) => onMakam(e.target.value)}
            >
              <option value="">{TR.transport.makamNone}</option>
              {makamOptions.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.label}
                  {m.hasIntonation ? " ♪" : ""}
                </option>
              ))}
            </select>
          </label>
        </div>
        <MakamIntonation slug={makamSlug} usage={makamUsage} />

        <p className="kv-ss__h">
          {TR.transport.transpose}
          <button
            id="transpose-advanced"
            type="button"
            className="kv-ss__link"
            title={TR.transport.transposeAdvancedButtonTitle}
            onClick={onTransposeAdvanced}
          >
            {TR.transport.transposeAdvanced} ›
          </button>
        </p>
        <NiceSelect
          id="transpose"
          aria-label={TR.transport.transpose}
          data-linked={transposeLinked ? "1" : "0"}
          value={transposeLinked ? transpose : "custom"}
          onChange={(e) => onTranspose(Number(e.target.value))}
        >
          {!transposeLinked && (
            <option value="custom" disabled>
              {TR.transport.transposeCustom}
            </option>
          )}
          {transposeOptions.map(([commas, label]) => (
            <option key={commas} value={commas}>
              {label}
            </option>
          ))}
        </NiceSelect>

        <p className="kv-ss__h">{TR.transport.accidentals}</p>
        <div className="kv-ss__seg kv-ss__seg--3" role="group" aria-label={TR.transport.accidentals} data-accidentals={accidentalMode}>
          {ACCIDENTAL_MODES.map(([m, label]) => (
            <button key={m} type="button" aria-pressed={accidentalMode === m} onClick={() => onAccidentalMode(m)}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {extra && (
        <section className="kv-ss__sec" id="row-look">
          {extra}
        </section>
      )}
    </div>
  );
}
