# CalmWeb Design System (`DESIGN.md`)

> **One-Line Design Read**: `CalmWeb 跨語公文單步閱讀助手 | Style A: Editorial Print + Style E: Velvet Obsidian | nl + en + zh-Hant + ar (RTL)`

## 1. Reverse-Engineered Stakeholder Strategy (Zero Negative Emotion)
Grounded in real-world feedback from Dutch expats (`r/Netherlands` "blue envelope anxiety"), ADHD/dyslexic readers (W3C COGA, GOV.UK plain-language research), and light-sensitive/elderly users:
1. **Eliminate Blue-Envelope Paralysis**: Start with a serene, single-column cotton-rag paper stage—never a dense form or prefilled wall of text.
2. **Eliminate "Do I Owe This?" Shock**: Verdict-first hierarchy (1 unmistakable primary action + 1 date + 1 role-tagged amount with `tabular-nums`), paired with icons + text labels (never color alone).
3. **Eliminate Visual Overload & Halation**: Replace heavy wireframe borders with whisper-quiet tonal steps (`canvas -> surface -> elevated`) and `1px` editorial hairlines. Provide a mandatory **1-click top-right Velvet Obsidian toggle** (`oklch(0.190 0.014 255)` deep indigo-slate + warm ivory ink) for photophobic/night readers.
4. **Eliminate Time-Blindness & Drop-Off**: Use accessible `guanmo-ai` tactile physics (`Press Rebound 0.94`, `Hover Lift -2px`, `Stroke-Draw Checklist`, `Download Ring` for `.ics` reminders), all 100% operable via keyboard/single-click and static under `prefers-reduced-motion`.

## 2. Calibration Dials (1–10)
- `DESIGN_VARIANCE`: **5** (Swiss editorial restraint + expressive display headlines, 100% predictable wayfinding)
- `MOTION_INTENSITY`: **4** (140–240ms `cubic-bezier(0.22, 1, 0.36, 1)` compositor-only `transform`/`opacity`)
- `VISUAL_DENSITY`: **3** (Generous breathing room, max 3–4 key data points on the Single-Action Card)

## 3. Color Science (OKLCH + APCA + WCAG 2.2 AAA)
- **Daytime Polarity — Style A: Editorial Print (`data-style="editorial-print"`)**
  - `--bg-canvas`: `oklch(0.965 0.008 85)` (Cotton-rag paper, zero `#FFFFFF` glare)
  - `--bg-surface`: `oklch(0.935 0.011 85)` (Elevated paper sheet)
  - `--bg-elevated`: `oklch(0.980 0.005 85)` (Crisp inlay)
  - `--border-subtle`: `oklch(0.840 0.012 85)` (1px editorial hairline)
  - `--border-strong`: `oklch(0.550 0.015 260)` (`>= 3:1` input border)
  - `--ink-primary`: `oklch(0.190 0.015 260)` (Archival indigo-charcoal, `Lc ~93`)
  - `--ink-secondary`: `oklch(0.410 0.015 260)` (Muted ink, `Lc ~70`)
  - `--accent-primary`: `oklch(0.420 0.165 255)` (Archival Cobalt, `>= 7.1:1`)
  - `--accent-signal`: `oklch(0.460 0.175 28)` (Cinnabar / Vermilion alert, `>= 7.1:1`)
- **Night / Photophobia Polarity — Style E: Velvet Obsidian (`data-style="velvet-obsidian"`)**
  - `--bg-canvas`: `oklch(0.190 0.014 255)` (Deep warm indigo-slate, NEVER `#000000`)
  - `--bg-surface`: `oklch(0.238 0.016 255)` (Elevated card surface)
  - `--bg-elevated`: `oklch(0.285 0.018 255)` (Inlay / interactive control)
  - `--border-subtle`: `oklch(0.330 0.016 255)` (Quiet structural divider)
  - `--border-strong`: `oklch(0.560 0.016 255)` (`>= 3:1` control border)
  - `--ink-primary`: `oklch(0.910 0.012 85)` (Warm ivory anti-halation, `Lc ~-84`)
  - `--ink-secondary`: `oklch(0.765 0.012 250)` (Cool silver-mist)
  - `--accent-primary`: `oklch(0.780 0.125 200)` (Luminous Glacial Cyan, `>= 7.5:1`)
  - `--accent-signal`: `oklch(0.790 0.140 55)` (Warm Amber Gold, `>= 7.5:1`)

## 4. Multilingual Typography & Spatial Rules
- **Display (`H1`/`H2 >= 26px`)**: Local editorial serif (`"Iowan Old Style", "Palatino Linotype", Georgia, "Songti TC", "Noto Serif TC", serif`) with `text-wrap: balance` (zero external font CDN for strict EU GDPR).
- **Body (`16px–24px`, weight `400/700`)**: Local humanist sans-serif (`ui-sans-serif, system-ui, -apple-system, "PingFang TC", "Noto Sans TC", "Geeza Pro", "Noto Sans Arabic", sans-serif`) with `text-wrap: pretty`, `tabular-nums`, and `scroll-margin-top: 96px`.
- **Script Metrics**:
  - Latin (`nl`/`en`): `line-height: 1.65`, `letter-spacing: 0.02em`, `max-width: 65ch`.
  - CJK (`zh-Hant`): `line-height: 1.80`, `letter-spacing: 0.025em`, `max-width: 38em`, zero `font-style: italic`.
  - Arabic (`ar` RTL): `line-height: 1.88`, `letter-spacing: 0 !important`, logical CSS properties only.
- **Spatial Grid**: Strict 4px / 8px multiples (`4, 8, 12, 16, 24, 32, 48px`), touch targets `>= 44×44px`, `min-h-dvh`.
