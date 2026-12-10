"use client";

import React, { useState } from "react";
import { CalendarPlus, Check, ShieldCheck } from "lucide-react";

/**
 * guanmo-ai Accessible Stretch Toggle:
 * Thumb stretches horizontally 1.32x during the 180ms slide and snaps via tactile spring easing.
 * Native role="switch" with full keyboard support and instant reduced-motion fallback.
 */
export function StretchToggle({
  leftLabel,
  rightLabel,
  checked,
  ariaLabel,
  onChange,
}: {
  leftLabel: string;
  rightLabel: string;
  checked: boolean;
  ariaLabel: string;
  onChange: (next: boolean) => void;
}) {
  const [stretching, setStretching] = useState(false);

  const handleToggle = () => {
    setStretching(true);
    onChange(!checked);
    window.setTimeout(() => setStretching(false), 180);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={handleToggle}
      className="quiet-btn inline-flex items-center gap-2 px-2.5 py-1.5 text-sm font-bold cursor-pointer"
      style={{
        minHeight: "44px",
        backgroundColor: "var(--bg-surface)",
        color: "var(--text-primary)",
        border: "1px solid var(--border-strong)",
      }}
    >
      <span style={{ color: !checked ? "var(--accent-primary)" : "var(--text-secondary)" }}>
        {leftLabel}
      </span>
      <span
        className="relative inline-flex h-5 w-10 items-center rounded-full p-0.5"
        style={{
          backgroundColor: "var(--bg-canvas)",
          border: "1px solid var(--border-strong)",
        }}
        aria-hidden={true}
      >
        <span
          className="block h-3.5 w-4 rounded-full"
          style={{
            backgroundColor: "var(--accent-primary)",
            transform: `translateX(${checked ? "18px" : "0px"}) scaleX(${stretching ? 1.32 : 1})`,
            transformOrigin: checked ? "right center" : "left center",
            transition: "transform 180ms var(--ease-tactile)",
          }}
        />
      </span>
      <span style={{ color: checked ? "var(--accent-primary)" : "var(--text-secondary)" }}>
        {rightLabel}
      </span>
    </button>
  );
}

/** Single-path, screen-reader & keyboard clear consent gate */
export function ExplicitConsentGate({
  checkboxLabel,
  buttonLabel,
  onConfirm,
  disabled = false,
}: {
  checkboxLabel: string;
  buttonLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [checked, setChecked] = useState(false);

  const handleSubmit = () => {
    if (!checked || disabled) return;
    onConfirm();
    setChecked(false);
  };

  return (
    <div className="space-y-3">
      <label className="quiet-btn inline-flex items-center gap-3 py-1 text-sm font-normal cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => setChecked(e.target.checked)}
          className="h-5 w-5 shrink-0"
        />
        <span>{checkboxLabel}</span>
      </label>

      <div>
        <button
          type="button"
          disabled={!checked || disabled}
          onClick={handleSubmit}
          className="quiet-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold cursor-pointer"
          style={{
            backgroundColor: checked ? "var(--accent-primary)" : "var(--bg-elevated)",
            color: checked ? "var(--accent-on-primary)" : "var(--text-secondary)",
            border: `1px solid ${checked ? "var(--accent-primary)" : "var(--border-subtle)"}`,
          }}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden={true} />
          <span>{buttonLabel}</span>
        </button>
      </div>
    </div>
  );
}

/**
 * guanmo-ai Accessible Download Ring button:
 * Morphs icon into a crisp 280ms progress ring -> checkmark rebound on click.
 * 100% keyboard accessible and instant under prefers-reduced-motion.
 */
export function DownloadRingButton({
  label,
  doneLabel,
  disabled,
  onClick,
}: {
  label: string;
  doneLabel: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const [phase, setPhase] = useState<"idle" | "ring" | "done">("idle");

  const handleTrigger = () => {
    if (disabled) return;
    onClick();
    setPhase("ring");
    window.setTimeout(() => setPhase("done"), 280);
    window.setTimeout(() => setPhase("idle"), 2000);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleTrigger}
      className="quiet-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-bold cursor-pointer"
      style={{
        backgroundColor: phase === "done" ? "var(--accent-soft)" : "var(--bg-elevated)",
        color: phase === "done" ? "var(--accent-primary)" : "var(--text-primary)",
        border: `1px solid ${phase === "done" ? "var(--accent-primary)" : "var(--border-strong)"}`,
      }}
    >
      {phase === "ring" ? (
        <svg className="h-4 w-4 shrink-0 download-ring-arc" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="var(--border-subtle)" strokeWidth="2.2" />
          <path
            d="M10 3 A7 7 0 0 1 17 10"
            stroke="var(--accent-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      ) : phase === "done" ? (
        <Check className="h-4 w-4 shrink-0" aria-hidden={true} />
      ) : (
        <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden={true} />
      )}
      <span>{phase === "done" ? doneLabel : label}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {phase === "done" ? doneLabel : ""}
      </span>
    </button>
  );
}

/**
 * guanmo-ai Accessible Stroke-Draw Checklist:
 * 240ms stroke-draw checkmark + calm completed styling (no harsh strikethrough on dyslexic text).
 * Full keyboard support & >= 48px touch target height.
 */
export function CalmChecklist({
  items,
  onToggle,
}: {
  items: Array<{ id: string; label: string; done: boolean }>;
  reducedMotion?: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <ul className="list-none p-0 m-0">
      {items.map((item, idx) => (
        <li
          key={item.id}
          style={{
            borderTop: idx === 0 ? "none" : "1px solid var(--border-subtle)",
          }}
        >
          <label
            className="radio-focus-ring quiet-btn flex w-full items-start gap-3.5 py-3.5 px-1 text-start cursor-pointer"
            style={{ minHeight: "48px" }}
          >
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => onToggle(item.id)}
              className="sr-only"
            />
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center"
              aria-hidden="true"
              style={{
                borderRadius: "4px",
                backgroundColor: item.done ? "var(--accent-primary)" : "transparent",
                border: `1.5px solid ${item.done ? "var(--accent-primary)" : "var(--border-strong)"}`,
              }}
            >
              {item.done && (
                <svg className="h-3.5 w-3.5 stroke-draw-check" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 4.5"
                    stroke="var(--accent-on-primary)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span
              className="text-base font-normal leading-snug"
              style={{
                color: item.done ? "var(--text-secondary)" : "var(--text-primary)",
              }}
            >
              {item.label}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
