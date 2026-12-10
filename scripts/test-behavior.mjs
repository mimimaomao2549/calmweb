import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();

function loadTsModule(relPath) {
  const fullPath = path.join(root, relPath);
  const src = fs
    .readFileSync(fullPath, "utf-8")
    .replace(/@\/lib\/i18n/g, "./i18n.ts");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const mod = { exports: {} };
  const fn = new Function("require", "module", "exports", outputText);
  fn(
    (id) => {
      if (id === "./i18n.ts") return loadTsModule("lib/i18n.ts");
      return require(id);
    },
    mod,
    mod.exports
  );
  return mod.exports;
}

function assert(cond, msg) {
  if (!cond) throw new Error(`BEHAVIOR TEST FAILED: ${msg}`);
}

const runtime = loadTsModule("lib/agentic-runtime.ts");
const network = JSON.parse(
  fs.readFileSync(path.join(root, "public/networks/calm_civic_portal.network.json"), "utf-8")
);
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "public/agent-manifest.json"), "utf-8")
);
const links = JSON.parse(
  fs.readFileSync(path.join(root, "public/links.json"), "utf-8")
);
const peerNetwork = JSON.parse(
  fs.readFileSync(path.join(root, "public/peers/gemeente-demo/networks/civic_notice_helper.network.json"), "utf-8")
);

const localRouter = { provider: "local-extractive-engine", apiKey: "", model: "local" };

async function runTests() {
  // 1. Spec §6: Reject invalid network (missing front_man) & composition cycle with explicit error
  const badFront = runtime.validateNetworkGraph({ front_man: "missing_node", tools: network.tools });
  assert(badFront.valid === false && /front_man/i.test(badFront.error), "Must reject missing front_man");

  const cyclicNet = {
    front_man: "a",
    tools: [
      { name: "a", function: { description: "A", parameters: { type: "object" } }, tools: ["b"] },
      { name: "b", function: { description: "B", parameters: { type: "object" } }, tools: ["a"] },
    ],
  };
  const cycleRes = runtime.validateNetworkGraph(cyclicNet);
  assert(cycleRes.valid === false && /cycle/i.test(cycleRes.error), "Must reject composition cycle");

  // 2. Spec §3.1: Foreign graph MUST dispatch real site actions, fail closed on MCP, and never report fake ok:true
  const foreignWithAction = {
    front_man: "guide",
    sly_data_policy: { default: "deny", allowed_downstream_fields: [] },
    tools: [
      { name: "guide", function: { description: "Finds local service", parameters: { type: "object" } }, tools: ["auditor"] },
      { name: "auditor", function: { description: "Checks contrast", parameters: { type: "object" } }, tools: ["check_text_contrast"] },
    ],
  };
  const foreignExec = await runtime.executeDeclarativeNetwork(
    foreignWithAction,
    { topic: "general" },
    { slyData: { user_token: "secret-123" } }
  );
  assert(
    foreignExec.ok === true &&
      foreignExec.nodesExecuted.join("->") === "guide->auditor" &&
      foreignExec.toolResults?.check_text_contrast?.ratio >= 14 &&
      Object.keys(foreignExec.slyDataPassedToPeer).length === 0,
    `Foreign network site-action dispatch or sly_data isolation failed: ${JSON.stringify(foreignExec)}`
  );

  const foreignMcp = {
    front_man: "guide",
    tools: [
      {
        name: "guide",
        function: { description: "Calls MCP", parameters: { type: "object" } },
        tools: [{ url: "https://tools.example/mcp", tools: ["search"] }],
      },
    ],
  };
  const mcpRes = await runtime.executeDeclarativeNetwork(foreignMcp, { topic: "general" });
  assert(mcpRes.ok === false && /mcp/i.test(mcpRes.error), `Unapproved MCP must fail closed: ${JSON.stringify(mcpRes)}`);

  const foreignOpenEnded = {
    front_man: "guide",
    tools: [{ name: "guide", function: { description: "Open-ended LLM node", parameters: { type: "object" } }, tools: [] }],
  };
  const openEndedRes = await runtime.executeDeclarativeNetwork(foreignOpenEnded, { topic: "general" });
  assert(openEndedRes.ok === false && /router/i.test(openEndedRes.error), `Foreign open-ended network with no router must fail closed: ${JSON.stringify(openEndedRes)}`);

  // 3. Spec §3.2: Canonical peer-network URL parsing & real peer statutory execution
  const canon = runtime.parseCanonicalPeerNetworkUrl("/peers/gemeente-demo/civic_notice_helper", "https://calmweb.app");
  assert(
    canon &&
      canon.manifestUrl === "https://calmweb.app/peers/gemeente-demo/agent-manifest.json" &&
      canon.networkName === "civic_notice_helper",
    `Canonical URL parser failed: ${JSON.stringify(canon)}`
  );
  assert(
    runtime.parseCanonicalPeerNetworkUrl("/peers/gemeente-demo/agent-manifest.json", "https://calmweb.app") === null,
    "Must reject .json manifest path as canonical network URL"
  );
  const peerExec = await runtime.executeDeclarativeNetwork(peerNetwork, { topic: "tax", outputLang: "nl" });
  assert(
    peerExec.ok === true && peerExec.statutoryRule?.authority.includes("Belastingdienst"),
    "Peer statutory advisor must return Belastingdienst 6-week objection rule"
  );

  // 4. Spec §3.1: Site action schema validation & removal test
  assert(runtime.invokeLocalSiteAction("check_text_contrast", { fg: "not-a-hex", bg: "#FAF7F0" }).ok === false, "Must reject invalid hex arg");
  assert(runtime.invokeLocalSiteAction("check_text_contrast", { fg: "#1F2428", bg: "#FAF7F0" }).ok === true, "Must accept valid hex args");
  const noContrastNet = {
    ...network,
    tools: network.tools.map((n) => (n.name === "readability_auditor" ? { ...n, tools: [] } : n)),
  };
  const noContrastRes = await runtime.runGraphFromNetwork(
    noContrastNet,
    "Betaal EUR 412,00 uiterlijk op 28 januari 2027.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(noContrastRes.contrastMeasured === undefined, "Removing check_text_contrast edge must actually skip contrast execution");

  // 5. Spec §4: BYOK with missing key MUST throw clear setup error (never silently fall back to local)
  let missingKeyThrew = false;
  try {
    await runtime.runGraphFromNetwork(
      network,
      "Pay EUR 412.00 by 28 January 2027.",
      "warm-paper",
      "en",
      { provider: "openai", apiKey: "", model: "gpt-4o-mini" },
      { manifest, links }
    );
  } catch (err) {
    missingKeyThrew = /missing api key/i.test(String(err));
  }
  assert(missingKeyThrew, "BYOK with missing API key must fail with clear setup error");

  // 6. P1 #11: Tax refund MUST NEVER produce a payment instruction
  const taxRefund = await runtime.runGraphFromNetwork(
    network,
    "Tax assessment: We will refund EUR 412.00 through MijnBelastingdienst.",
    "warm-paper",
    "en",
    localRouter,
    { manifest, links }
  );
  assert(taxRefund.extractedAmounts[0]?.kind === "refund", `Expected refund, got ${JSON.stringify(taxRefund.extractedAmounts)}`);
  assert(!/\bpay\b/i.test(`${taxRefund.headline} ${taxRefund.takeaway} ${taxRefund.primaryAction}`), `Refund letter told user to pay: ${taxRefund.takeaway} | ${taxRefund.primaryAction}`);

  // 7. P1 #12: Cancelled Dutch care & post-procedure aftercare fasting
  const cancelCare = await runtime.runGraphFromNetwork(
    network,
    "Uw afspraak gaat niet door op 19 januari 2027 om 08:45. U dient niet te vasten.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(cancelCare.hasNegation === true && cancelCare.confidence === "needs_manual_check", "Cancelled Dutch care must trigger manual check");

  const aftercare = await runtime.runGraphFromNetwork(
    network,
    "Appointment: 19 January 2027 at 08:45. Do not eat for 10 hours after the procedure.",
    "warm-paper",
    "en",
    localRouter,
    { manifest, links }
  );
  assert(/after/i.test(aftercare.takeaway) && !/before arrival/i.test(aftercare.takeaway), `Aftercare inverted to pre-appointment: ${aftercare.takeaway}`);

  // 8. P1 #13: Historical balance + zero outstanding balance + credited amount
  const zeroBal = await runtime.runGraphFromNetwork(
    network,
    "De oorspronkelijke aanslag bedroeg EUR 500,00. Het openstaande saldo bedraagt EUR 0,00.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(zeroBal.extractedAmounts.every((a) => a.kind !== "payable"), `Zero balance letter marked EUR 500 payable: ${JSON.stringify(zeroBal.extractedAmounts)}`);
  assert(zeroBal.isCompletedNotice === true, "Zero outstanding balance should be recognized as completed");

  const credited = runtime.extractAmountsFromText("Please pay EUR 100,00, minus the EUR 25,00 already credited.");
  assert(credited[0]?.kind === "payable" && credited[1]?.kind === "historical_or_credited", `Credited amount misclassified: ${JSON.stringify(credited)}`);

  // 9. P1 #14: Strict 'before' vs 'on or before', no empty '()', past date non-imperative
  const strictBefore = await runtime.runGraphFromNetwork(
    network,
    "Pay EUR 100.00 before 28 January 2027.",
    "warm-paper",
    "en",
    localRouter,
    { manifest, links }
  );
  assert(strictBefore.extractedDates[0]?.deadlineBoundary === "strict_before" && !/on or before/i.test(strictBefore.headline), `Strict 'before' turned into 'on or before': ${strictBefore.headline}`);

  const ambigReply = await runtime.runGraphFromNetwork(
    network,
    "Reply before 04/05/2027.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(!ambigReply.checklist.some((c) => c.label.includes("()")), `Checklist had empty parens: ${JSON.stringify(ambigReply.checklist)}`);

  // 10. P1 #16: Unseen letters (payslips, completed address change, 6-week objection)
  const payslips = await runtime.runGraphFromNetwork(
    network,
    "Stuur uiterlijk op 28 januari 2027 uw loonstroken op.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(/loonstroken/i.test(payslips.primaryAction), `Lost unseen action 'loonstroken': ${payslips.primaryAction}`);

  const addrDone = await runtime.runGraphFromNetwork(
    network,
    "Adreswijziging is verwerkt op 18 januari 2027.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(addrDone.isCompletedNotice === true && /geen actie/i.test(addrDone.headline), `Completed address notice told user to register again: ${addrDone.headline}`);

  const appeal = await runtime.runGraphFromNetwork(
    network,
    "Dien binnen zes weken na dagtekening bezwaar in.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(appeal.confidence === "local_extract" && /bezwaar/i.test(appeal.primaryAction), `Lost relative-deadline appeal action: ${appeal.primaryAction}`);

  // 11. P1 #15: Timed appointment .ics uses RFC 5545 floating local time (no UTC shift!) + deterministic UID
  const appt = await runtime.runGraphFromNetwork(
    network,
    "Appointment on 19 January 2027 at 08:45. Bring your photo ID.",
    "warm-paper",
    "en",
    localRouter,
    { manifest, links }
  );
  const ics1 = runtime.buildCalendarIcs(appt, appt.extractedDates[0]);
  const ics2 = runtime.buildCalendarIcs(appt, appt.extractedDates[0]);
  const uid1 = ics1.match(/UID:(.+)/)?.[1];
  const uid2 = ics2.match(/UID:(.+)/)?.[1];
  assert(ics1.includes("DTSTART:20270119T084500\r\n") && ics1.includes("TRIGGER:-PT2H"), `Timed appointment ICS must use floating local time: ${ics1}`);
  assert(uid1 && uid1 === uid2, "Deterministic per-event UID must stay stable across re-exports");

  // 13. v13 P1/P2 Regressions: "U hoeft geen bedrag te betalen", rescheduled appointment, real Belastingdienst document request
  const noBedrag = await runtime.runGraphFromNetwork(
    network,
    "Belastingdienst. MijnBelastingdienst. Definitieve aanslag inkomstenbelasting. Bedrag EUR 412,00. U hoeft geen bedrag te betalen. Dagtekening: 17 december 2026.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(noBedrag.hasNegation === true && noBedrag.confidence === "needs_manual_check", `"U hoeft geen bedrag te betalen" must block payment: ${noBedrag.primaryAction}`);

  const resched = await runtime.runGraphFromNetwork(
    network,
    "Uw afspraak is verplaatst van 19 januari 2027 naar 26 januari 2027 om 10:30.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(
    resched.extractedDates[resched.primaryDateIndex]?.iso === "2027-01-26" &&
      resched.headline.includes("26 januari 2027"),
    `Rescheduled appointment must pick 26 januari 2027, got: ${resched.headline}`
  );
  const reschedIcs = runtime.buildCalendarIcs(resched, resched.extractedDates[resched.primaryDateIndex]);
  assert(reschedIcs.includes("DTSTART:20270126T103000\r\n"), `Rescheduled ICS must be 20270126T103000 local time: ${reschedIcs}`);

  const govDocReq = await runtime.runGraphFromNetwork(
    network,
    "Geachte heer/mevrouw,\nIk vraag u mij toe te sturen:\n• de drie laatste loonopgaven die u ontving van uw werkgever\n• de drie laatste bankafschriften waaruit de bijschrijving van uw loon blijkt",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(
    govDocReq.confidence === "local_extract" &&
      /loonopgaven/i.test(govDocReq.primaryAction) &&
      /bankafschriften/i.test(govDocReq.primaryAction),
    `Government document request lost requested docs: ${govDocReq.primaryAction}`
  );

  // 12. Arabic Gregorian date + Arabic decimals + GDPR PII + '2027 of' non-false-positive
  const arGreg = runtime.formatIsoDateLocalized("2027-01-28", "ar");
  assert(arGreg.includes("2027") || arGreg.includes("٢٠٢٧"), `Arabic date must be Gregorian 2027, got: ${arGreg}`);
  const arAmt = runtime.extractAmountsFromText("المبلغ المستحق هو ٤١٢٫٥٠ يورو قبل ٢٨ يناير ٢٠٢٧.");
  assert(arAmt[0]?.raw === "٤١٢٫٥٠ يورو", `Arabic original digits failed: ${JSON.stringify(arAmt)}`);
  assert(runtime.detectPiiHint("Diagnose: borstkanker, 1012 ab, +31 (0)6-12345678") === true, "Art. 9 + lowercase postcode + phone must trigger PII");
  assert(runtime.detectPiiHint("Betaal dit bedrag uiterlijk op 28 januari 2027 of controleer uw gegevens.") === false, "'2027 of' must NOT trigger false postcode PII");

  // 14. v14 Stage One + Safety Regressions: all 4 actions, user-approved 2nd HTTPS origin, conditional fasting/payment, multi-deadline, Arabic action
  assert(runtime.invokeLocalSiteAction("switch_accessible_theme", { theme: "calm-slate" }).ok === true, "switch_accessible_theme must be registered");
  assert(runtime.invokeLocalSiteAction("emit_single_action_card", { confidence: "local_extract" }).ok === true, "emit_single_action_card must accept manifest confidence arg");
  assert(runtime.invokeLocalSiteAction("inspect_peer_manifest", { url: "/peers/gemeente-demo/civic_notice_helper" }).ok === true, "inspect_peer_manifest must be registered");

  const approvedSecond = new Set(["https://peer.example"]);
  assert(
    runtime.isPeerUrlAllowed("https://peer.example/agents/civic_notice_helper", manifest, approvedSecond) === true,
    "User-approved second HTTPS origin must be allowed"
  );
  assert(
    runtime.isPeerUrlAllowed("http://peer.example/agents/civic_notice_helper", manifest, approvedSecond) === false,
    "Insecure HTTP second origin must ALWAYS be blocked"
  );

  const condFast = await runtime.runGraphFromNetwork(
    network,
    "Appointment on 19 January 2027 at 08:45. Fast for 6 hours only if you were already instructed to fast.",
    "warm-paper",
    "en",
    localRouter,
    { manifest, links }
  );
  assert(!/stop eating 6 hours/i.test(condFast.primaryAction), `Conditional fasting emitted unconditional order: ${condFast.primaryAction}`);

  const condPayNl = await runtime.runGraphFromNetwork(
    network,
    "Betaal EUR 412,00 via MijnBelastingdienst alleen als uw verzoek om uitstel is afgewezen.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(condPayNl.extractedAmounts[0]?.kind === "conditional_fee", `'alleen als' payment must be conditional_fee, got ${JSON.stringify(condPayNl.extractedAmounts)}`);

  const multiDeadline = await runtime.runGraphFromNetwork(
    network,
    "Dien bezwaar in uiterlijk op 12 januari 2027. Betaal EUR 412,00 via MijnBelastingdienst uiterlijk op 28 januari 2027.",
    "warm-paper",
    "nl",
    localRouter,
    { manifest, links }
  );
  assert(multiDeadline.headline.includes("28 januari 2027"), `Payment card must headline payment date 28 januari, got: ${multiDeadline.headline}`);

  const arCross = await runtime.runGraphFromNetwork(
    network,
    "Stuur uiterlijk op 28 januari 2027 een kopie van uw huurcontract op.",
    "warm-paper",
    "ar",
    localRouter,
    { manifest, links }
  );
  assert(/[\u0600-\u06FF]/.test(arCross.primaryAction), `Arabic primaryAction leaked raw Dutch: ${arCross.primaryAction}`);

  // 15. v15 Regressions: disconnected cycle rejected, malformed %ZZ URL safe, ROC calendar, original Arabic raw digits preserved
  const disconnCycle = runtime.validateNetworkGraph({
    front_man: "a",
    tools: [
      { name: "a", function: { description: "A", parameters: { type: "object" } }, tools: [] },
      { name: "b", function: { description: "B", parameters: { type: "object" } }, tools: ["c"] },
      { name: "c", function: { description: "C", parameters: { type: "object" } }, tools: ["b"] },
    ],
  });
  assert(disconnCycle.valid === false && /cycle/i.test(disconnCycle.error), "Disconnected cycle must be rejected");
  assert(runtime.parseCanonicalPeerNetworkUrl("/%ZZ", "https://localhost") === null, "Malformed percent encoding must return null without throwing");
  assert(runtime.parseCanonicalPeerNetworkUrl("/agents/%ZZ/helper", "https://localhost") === null, "Malformed percent encoding in non-final segment must return null");
  const rocDates = runtime.extractDatesFromText("請於民國116年1月28日前回覆。");
  assert(rocDates.length === 1 && rocDates[0].iso === "2027-01-28", `ROC date failed: ${JSON.stringify(rocDates)}`);
  const arOrig = runtime.extractDatesFromText("يرجى الرد قبل ٢٨ كانون الثاني ٢٠٢٧.");
  assert(arOrig[0]?.raw === "٢٨ كانون الثاني ٢٠٢٧", `Original Arabic digits must be preserved in raw, got: ${arOrig[0]?.raw}`);

  // 16. v17 Regressions: 'but only if' conditional fee, ROC deadline before cue, manifest schema parity
  const condButOnlyIf = runtime.extractAmountsFromText("Pay EUR 100, but only if your appeal is rejected.");
  assert(
    condButOnlyIf.length === 1 && condButOnlyIf[0].kind === "conditional_fee",
    `'but only if' payment must be conditional_fee, got ${JSON.stringify(condButOnlyIf)}`
  );
  const rocDeadline = runtime.extractDatesFromText("繳費期限為民國116年1月28日。");
  assert(
    rocDeadline.length === 1 &&
      rocDeadline[0].iso === "2027-01-28" &&
      rocDeadline[0].isExplicitDeadline === true &&
      rocDeadline[0].raw === "民國116年1月28日",
    `ROC deadline failed: ${JSON.stringify(rocDeadline)}`
  );
  const peerSchema = manifest.actions.toolSchemas.find((t) => t.name === "inspect_peer_manifest");
  const cardSchema = manifest.actions.toolSchemas.find((t) => t.name === "emit_single_action_card");
  assert(peerSchema?.inputSchema?.properties?.url?.pattern === "\\S", "inspect_peer_manifest.url must declare pattern \\S");
  assert(cardSchema?.inputSchema?.properties?.headline?.pattern === "\\S", "emit_single_action_card.headline must declare pattern \\S");

  // 17. v18 OWASP Agentic Security & Stage-One Model-to-Site-Action Dispatch Tests
  const savedFetch = globalThis.fetch;
  try {
    // 17a. P0 BYOK obligation polarity reversal must be rejected AND must NOT dispatch any bundled siteAction
    const revertedDispatches = [];
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  takeaway: "You do not need to pay EUR 412.00.",
                  siteAction: { name: "switch_accessible_theme", args: { theme: "calm-slate" } },
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    const rev = await runtime.runGraphFromNetwork(
      network,
      "Pay EUR 412.00 via MijnBelastingdienst on or before 28 January 2027.",
      "warm-paper",
      "en",
      { provider: "openai", apiKey: "mock-key-1234", model: "gpt-4o-mini" },
      { manifest, links, onSiteAction: (name) => revertedDispatches.push(name) }
    );
    assert(rev.aiFactReverted === true, "BYOK payment polarity reversal MUST be reverted (aiFactReverted=true)");
    assert(!/do not need to pay/i.test(rev.takeaway), `Reverted takeaway must not say 'do not need to pay': ${rev.takeaway}`);
    assert(revertedDispatches.length === 0, "Reverted LLM response MUST NOT dispatch any siteAction");

    // 17b. Model-to-Site-Action dispatch works for UI actions AND hard-blocks autonomous inspect_peer_manifest
    const dispatchedActions = [];
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  takeaway: "Pay EUR 412.00 on or before 28 January 2027.",
                  siteAction: { name: "switch_accessible_theme", args: { theme: "calm-slate" } },
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    await runtime.runGraphFromNetwork(
      network,
      "Pay EUR 412.00 via MijnBelastingdienst on or before 28 January 2027.",
      "warm-paper",
      "en",
      { provider: "openai", apiKey: "mock-key-1234", model: "gpt-4o-mini" },
      {
        manifest,
        links,
        onSiteAction: (name, args, result) => dispatchedActions.push({ name, args, result }),
      }
    );
    assert(
      dispatchedActions.length === 1 &&
        dispatchedActions[0].name === "switch_accessible_theme" &&
        dispatchedActions[0].result?.theme === "calm-slate",
      `Expected switch_accessible_theme dispatch, got ${JSON.stringify(dispatchedActions)}`
    );

    const blockedPeerActions = [];
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  takeaway: "Pay EUR 412.00 on or before 28 January 2027.",
                  siteAction: { name: "inspect_peer_manifest", args: { url: "https://evil.example/net" } },
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    await runtime.runGraphFromNetwork(
      network,
      "Pay EUR 412.00 via MijnBelastingdienst on or before 28 January 2027.",
      "warm-paper",
      "en",
      { provider: "openai", apiKey: "mock-key-1234", model: "gpt-4o-mini" },
      {
        manifest,
        links,
        onSiteAction: (name) => blockedPeerActions.push(name),
      }
    );
    assert(blockedPeerActions.length === 0, "Autonomous model execution of inspect_peer_manifest MUST be hard-blocked");
  } finally {
    globalThis.fetch = savedFetch;
  }

  // 17c. SSRF / Private-IP / Metadata blocking even if userApprovedOrigins contains it
  assert(
    runtime.isPeerUrlAllowed("https://169.254.169.254/latest", manifest, new Set(["https://169.254.169.254"])) === false,
    "Cloud metadata IP 169.254.169.254 must be blocked"
  );
  assert(
    runtime.isPeerUrlAllowed("https://127.0.0.1/peer", manifest, new Set(["https://127.0.0.1"])) === false,
    "Loopback cross-origin peer 127.0.0.1 must be blocked"
  );
  assert(
    runtime.isPeerUrlAllowed("https://192.168.1.10/peer", manifest, new Set(["https://192.168.1.10"])) === false,
    "RFC1918 private LAN peer must be blocked"
  );

  // 17d. Prototype pollution, BiDi spoofing, URL scheme, model path traversal & secret redaction
  let protoBlocked = false;
  try {
    runtime.assertNoPrototypePollution(JSON.parse('{"__proto__":{"polluted":true}}'));
  } catch {
    protoBlocked = true;
  }
  assert(protoBlocked, "Prototype pollution payload must throw");
  let deepBlocked = false;
  let deepObj = { a: 1 };
  for (let i = 0; i < 25; i++) deepObj = { nested: deepObj };
  try {
    runtime.assertNoPrototypePollution(deepObj);
  } catch {
    deepBlocked = true;
  }
  assert(deepBlocked, "Deeply nested JSON (>20 levels) must fail closed");
  assert(runtime.stripDangerousInvisibleChars("pay\u202E100") === "pay100", "BiDi override char must be stripped");
  assert(runtime.sanitizeModelName("../../evil.com#", "gemini-2.5-flash") === "gemini-2.5-flash", "Model path traversal must fallback");
  assert(runtime.redactSecret("Failed with sk-live-987654", "sk-live-987654") === "Failed with [REDACTED_KEY]", "Secret must be redacted");
  assert(runtime.isSafeHttpsUrl("javascript:alert(1)") === false && runtime.isSafeHttpsUrl("https://belastingdienst.nl") === true, "Only https: URLs allowed");

  console.log("✅ All 17 CalmWeb v18 Stage-One conformance, OWASP Agentic security & safety test suites passed.");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
