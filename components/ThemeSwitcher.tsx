"use client";

import React from "react";
import { Check, Moon, Sun, Leaf } from "lucide-react";
import type { CalmTheme } from "@/lib/agentic-runtime";

/**
 * Whisper-quiet segmented polarity & theme switcher:
 * Style A (Editorial Print) · Style C (Neo-Stationery) · Style E (Velvet Obsidian)
 * Built with native radio inputs for full arrow-key navigation & zero wireframe clutter.
 */
export function ThemeSwitcher({
  theme,
  groupLabel,
  labels,
  onChange,
}: {
  theme: CalmTheme;
  groupLabel: string;
  labels: { paper: string; softGreen: string; dark: string };
  onChange: (next: CalmTheme) => void;
}) {
  const options: Array<{
    id: CalmTheme;
    label: string;
    Icon: typeof Sun;
  }> = [
    { id: "warm-paper", label: labels.paper, Icon: Sun },
    { id: "sage-mist", label: labels.softGreen, Icon: Leaf },
    { id: "calm-slate", label: labels.dark, Icon: Moon },
  ];

  return (
    <fieldset
      className="m-0 inline-flex flex-wrap items-center gap-1 p-1"
      style={{
        backgroundColor: "var(--bg-surface)",
        border: "1px solid var(--border-strong)",
        borderRadius: "var(--radius-ui)",
      }}
    >
      <legend className="sr-only">{groupLabel}</legend>
      {options.map(({ id, label, Icon }) => {
        const active = theme === id;
        return (
          <label
            key={id}
            className="radio-focus-ring quiet-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold cursor-pointer"
            style={{
              minHeight: "44px",
              backgroundColor: active ? "var(--bg-elevated)" : "transparent",
              color: active ? "var(--accent-primary)" : "var(--text-secondary)",
              border: active ? "1px solid var(--border-strong)" : "1px solid transparent",
              boxShadow: active ? "var(--shadow-card)" : "none",
            }}
          >
            <input
              type="radio"
              name="calmweb-theme"
              value={id}
              checked={active}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />
            <span>{label}</span>
            {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />}
          </label>
        );
      })}
    </fieldset>
  );
}
