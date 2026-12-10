import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.join(root, "public", "agent-manifest.json");
const wellKnownPath = path.join(root, "public", ".well-known", "agent-manifest.json");
const linksPath = path.join(root, "public", "links.json");
const runtimePath = path.join(root, "lib", "agentic-runtime.ts");
const vercelPath = path.join(root, "vercel.json");
const headersPath = path.join(root, "public", "_headers");
const cssPath = path.join(root, "app", "globals.css");

function assert(condition, message) {
  if (!condition) {
    throw new Error(`SPEC VALIDATION FAILED: ${message}`);
  }
}

function hexToRgb(hex) {
  const c = hex.replace("#", "").trim();
  const n = parseInt(c, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// 1. Manifest, .well-known parity, Tool Schemas, Graph Edges
const manifestRaw = fs.readFileSync(manifestPath, "utf-8");
assert(fs.existsSync(wellKnownPath), ".well-known/agent-manifest.json missing");
assert(
  fs.readFileSync(wellKnownPath, "utf-8") === manifestRaw,
  ".well-known/agent-manifest.json must be byte-identical to /agent-manifest.json"
);

const manifest = JSON.parse(manifestRaw);
assert(manifest.manifest_version === "0.3", "manifest_version must be '0.3'");
assert(manifest.llm_router?.mode === "byok", "llm_router.mode must be 'byok'");
assert(manifest.llm_router?.key_transport === "http-header-only", "key_transport must forbid URL secrets");
assert(manifest.llm_router?.require_https === true, "require_https must be true");
assert(manifest.peer_policy === "strict", "peer_policy must be strict");
const declaredTools = new Set(manifest.actions?.agentTools || []);
assert(declaredTools.size >= 4, "actions.agentTools must declare tools");
assert(
  Array.isArray(manifest.actions?.toolSchemas) && manifest.actions.toolSchemas.length === declaredTools.size,
  "actions.toolSchemas must declare JSON schemas for every agentTool"
);

// 2. Spec §3.3 links.json (version: 1, network-scoped bindings, canonical peer-network URLs)
const links = JSON.parse(fs.readFileSync(linksPath, "utf-8"));
assert(links.version === 1, "links.json version must be integer 1 per Spec §3.3");
assert(links.networks && typeof links.networks === "object", "links.json must contain networks map");

for (const net of manifest.networks || []) {
  const netFile = path.join(root, "public", net.hocon.replace(/^\//, ""));
  assert(fs.existsSync(netFile), `Network file missing: ${netFile}`);
  const networkDef = JSON.parse(fs.readFileSync(netFile, "utf-8"));
  assert(networkDef.front_man === net.front_man, "front_man mismatch");
  assert(networkDef.sly_data_policy?.default === "deny", "sly_data_policy.default must be 'deny'");
  const nodeNames = new Set(networkDef.tools.map((t) => t.name));
  assert(nodeNames.has(networkDef.front_man), "front_man must exist in tools[]");

  const netLinks = links.networks[net.name] || {};
  for (const node of networkDef.tools) {
    assert(node.function?.parameters?.type === "object", `Node ${node.name} missing parameters`);
    for (const edge of node.tools || []) {
      if (typeof edge !== "string") continue;
      assert(
        nodeNames.has(edge) || declaredTools.has(edge) || Boolean(netLinks[edge]),
        `Dangling edge "${edge}" in node "${node.name}"`
      );
    }
  }
}

// Verify every canonical peer-network URL in links.json resolves to a valid peer manifest + exact named network!
for (const [localNet, bindings] of Object.entries(links.networks)) {
  assert(bindings && typeof bindings === "object", `links.json networks.${localNet} must be an object`);
  for (const [alias, canonicalUrl] of Object.entries(bindings)) {
    assert(typeof canonicalUrl === "string" && !canonicalUrl.includes("#"), `Link "${alias}" must use canonical path URL without #fragment`);
    if (canonicalUrl.startsWith("/")) {
      const clean = canonicalUrl.replace(/\/+$/, "");
      const idx = clean.lastIndexOf("/");
      const basePath = clean.slice(0, idx + 1);
      const netName = clean.slice(idx + 1);
      const peerManifestFile = path.join(root, "public", basePath.replace(/^\//, ""), "agent-manifest.json");
      assert(fs.existsSync(peerManifestFile), `Peer manifest missing for ${canonicalUrl}: ${peerManifestFile}`);
      const peerMan = JSON.parse(fs.readFileSync(peerManifestFile, "utf-8"));
      const matched = (peerMan.networks || []).find((n) => n.name === netName);
      assert(Boolean(matched), `Peer manifest ${peerManifestFile} missing exact network "${netName}"`);
      const peerNetFile = path.join(path.dirname(peerManifestFile), matched.hocon);
      assert(fs.existsSync(peerNetFile), `Peer network file missing: ${peerNetFile}`);
      const peerNetDef = JSON.parse(fs.readFileSync(peerNetFile, "utf-8"));
      assert(peerNetDef.front_man === matched.front_man, `Peer front_man mismatch in ${peerNetFile}`);
    }
  }
}

// 3. Security Headers & CORS Parity (vercel.json AND public/_headers)
const vercelCfg = JSON.parse(fs.readFileSync(vercelPath, "utf-8"));
const hdrMap = Object.fromEntries(
  (vercelCfg.headers?.[0]?.headers || []).map((h) => [h.key.toLowerCase(), h.value])
);
const cfHeaders = fs.readFileSync(headersPath, "utf-8");

for (const reqKey of [
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "strict-transport-security",
  "permissions-policy",
  "cross-origin-opener-policy",
  "content-security-policy",
]) {
  assert(Boolean(hdrMap[reqKey]), `vercel.json missing ${reqKey}`);
  assert(cfHeaders.toLowerCase().includes(reqKey), `public/_headers missing ${reqKey}`);
}
assert(hdrMap["content-security-policy"].includes("object-src 'none'"), "CSP must set object-src 'none'");
assert(hdrMap["content-security-policy"].includes("frame-ancestors 'none'"), "CSP must set frame-ancestors 'none'");
assert(hdrMap["content-security-policy"].includes("upgrade-insecure-requests"), "CSP must set upgrade-insecure-requests");
assert(!hdrMap["content-security-policy"].includes("http:"), "CSP connect-src must never permit insecure http:");

const vercelSources = new Set((vercelCfg.headers || []).map((h) => h.source));
for (const corsRoute of ["/agent-manifest.json", "/.well-known/agent-manifest.json", "/links.json", "/networks/(.*)", "/peers/(.*)"]) {
  assert(vercelSources.has(corsRoute), `vercel.json missing CORS rule for ${corsRoute}`);
}
for (const cfRoute of ["/agent-manifest.json", "/.well-known/agent-manifest.json", "/links.json", "/networks/*", "/peers/*"]) {
  assert(cfHeaders.includes(cfRoute), `public/_headers missing CORS rule for ${cfRoute}`);
}

// 4. Runtime Security Checks
const runtimeSrc = fs.readFileSync(runtimePath, "utf-8");
assert(!/generateContent\?key=/.test(runtimeSrc), "API key must never appear in URL query string");
assert((runtimeSrc.match(/redirect:\s*["']error["']/g) || []).length >= 3, "All external fetch calls must set redirect: 'error'");
assert(runtimeSrc.includes("systemInstruction"), "Gemini BYOK must isolate instructions in systemInstruction");

// 5. Exact WCAG Contrast Ratios (>= 7.1:1 text/accent/alert & accent on accent-soft, >= 4.4:1 borders)
const css = fs.readFileSync(cssPath, "utf-8");
const themes = [
  { name: "warm-paper", block: css.match(/\[data-theme="warm-paper"\][\s\S]*?\}/)?.[0] || "" },
  { name: "sage-mist", block: css.match(/\[data-theme="sage-mist"\][\s\S]*?\}/)?.[0] || "" },
  { name: "calm-slate", block: css.match(/\[data-theme="calm-slate"\][\s\S]*?\}/)?.[0] || "" },
];
for (const t of themes) {
  const getHex = (varName) => t.block.match(new RegExp(`${varName}:\\s*(#[0-9A-Fa-f]{6})`))?.[1];
  const canvas = getHex("--bg-canvas");
  const surface = getHex("--bg-surface");
  const primary = getHex("--text-primary");
  const secondary = getHex("--text-secondary");
  const accent = getHex("--accent-primary");
  const accentSoft = getHex("--accent-soft");
  const alert = getHex("--accent-alert");
  const border = getHex("--border-strong");

  for (const [label, fg] of [
    ["text-primary", primary],
    ["text-secondary", secondary],
    ["accent-primary", accent],
    ["accent-alert", alert],
  ]) {
    const rCanvas = contrast(fg, canvas);
    const rSurface = contrast(fg, surface);
    assert(rCanvas >= 7.1, `${t.name} ${label} on canvas is ${rCanvas.toFixed(2)}:1 (< 7.1:1)`);
    assert(rSurface >= 7.1, `${t.name} ${label} on surface is ${rSurface.toFixed(2)}:1 (< 7.1:1)`);
  }
  const rAccentSoft = contrast(accent, accentSoft);
  assert(rAccentSoft >= 7.1, `${t.name} accent-primary on accent-soft is ${rAccentSoft.toFixed(2)}:1 (< 7.1:1)`);

  const rBorder = contrast(border, surface);
  assert(rBorder >= 4.4, `${t.name} border-strong on surface is ${rBorder.toFixed(2)}:1 (< 4.4:1)`);
}

console.log("✅ CalmWeb v12 Open Agentic Web MVP Spec §3.2/§3.3 conformance, CORS parity, and exact WCAG AAA contrast passed.");
