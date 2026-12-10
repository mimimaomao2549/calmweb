# CalmWeb — Plain-Language Letter Helper (Open Agentic Web Prototype)

> Built for the **Cognizant Open Agentic Web Challenge** (`https://cognizant-agenticweb.devpost.com/`).  
> A zero-tracking, browser-native plain-language letter helper that extracts verifiable dates, European/international amounts, and verbatim source quotes on your device—and explains letters in **your chosen interface language** (`NL`, `EN`, `中文`, `العربية`).

## Verified Capabilities
- **Cross-Lingual On-Device Extraction (Zero External Fonts, Zero Server Cost)**:
  - Paste a letter in Dutch, English, Chinese, or Arabic and receive the structured summary in your chosen UI language alongside verbatim quotes in the letter's original language/direction.
  - Preserves European & international decimals (`EUR 412,00`, `EUR 1.250,00`, `EUR 45.50`, `EUR 1,850.00`), validates real Gregorian dates (rejects `31-02-2027`), flags ambiguous numeric dates (`04/05/2027`), scopes conditional fees per clause, detects action negations (`do not fast`), and never invents medical or legal instructions.
  - Requires explicit date confirmation before generating an **RFC 5545** compliant `.ics` reminder (`UID`, `DTSTAMP`, escaped text, 75-octet folding), always using verified local text for the calendar summary.
- **Hardened Browser Security**:
  - **One-Shot Host + Letter Bound BYOK Consent**: API keys stay in memory (`autoComplete="off"`), use HTTP headers only (`x-goog-api-key` / `Authorization`) to strictly CSP-allowlisted HTTPS endpoints (`generativelanguage.googleapis.com` or `api.openai.com`) with `redirect: "error"`.
  - **Best-Effort Client-Side PII Guard & Post-LLM Fact Check**: Blocks external BYOK transmission if formatted/unformatted Dutch BSN (with 11-proef check), EU IBAN, or clinical identifiers are detected, and verifies LLM draft outputs against locally extracted dates/amounts.
  - **Fail-Closed Peer Inspection**: Denies requests until manifest loads, resolves all URLs against `window.location.origin` (blocking `//evil.example`), enforces `redirect: "error"`, and requires explicit user consent.
  - **Strict HTTP Headers**: Both `vercel.json` and `public/_headers` configure matching CSP (`object-src 'none'`, `frame-ancestors 'none'`, explicit `connect-src`), `HSTS`, `Permissions-Policy`, `COOP`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`.
- **Measured Contrast & Accessibility**:
  - Every text, secondary, accent, and alert token across all 3 themes (`Paper`, `Soft green`, `Dark`) is mathematically verified `>= 7.1:1` on both canvas and surface by `npm run test:spec`; form borders are verified `>= 4.4:1`.
  - Full-page 4-language localization syncing `<html lang dir>`, topic-named samples with 1-click draft restore, native arrow-key radio theme selector with visible checkmarks, `100%`–`150%` text scaling, and true zero-motion mode.

## Honest Scope
- Static browser prototype implementing a fixed 4-stage pipeline driven by `/agent-manifest.json` and `/networks/calm_civic_portal.network.json`; does not claim full remote cross-site Neuro SAN delegation or formal legal EAA / EN 301 549 certification. Production institutional deployment requires full assistive-technology testing and a GDPR DPIA.

## Quick Start
```bash
npm install
npm run test:spec   # Validates manifest, graph edges, exact WCAG contrast (>=7.1:1), security headers & edge-case behavior
npm run build       # Static export to ./out
```

## License
MIT License — see [LICENSE](./LICENSE).
