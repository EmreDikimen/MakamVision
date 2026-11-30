/**
 * A native <select>, dressed (owner, 2026-11-30: the transposition arrow sat too far right, and the
 * "Gelişmiş" dialog's selects "look like plain HTML").
 *
 * ⚠ STILL A REAL <select> — the phone opens its own picker, and checks drive it with
 * `selectOption` by id. Only the drawing changes: the OS arrow is removed (`appearance: none`) and
 * our own chevron sits 16px in from the edge, in the field's ink, over a field shaped like every
 * other control in the ⚙ sheet. Every prop goes to the select itself.
 */
import type { SelectHTMLAttributes } from "react";

export function NiceSelect({ className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={`kv-nsel ${className}`}>
      <select {...rest} className="kv-nsel__select">
        {children}
      </select>
      <svg
        className="kv-nsel__chev"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M6 9.5l6 6 6-6" />
      </svg>
    </span>
  );
}
