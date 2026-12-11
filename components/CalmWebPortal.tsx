"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Languages,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  type AgentManifest,
  type CalmTheme,
  type LinksManifest,
  type MotionPref,
  type NetworkDefinition,
  type PeerInspectionResult,
  type RouterConfig,
  type SingleActionCardResult,
  type TextScale,
  THEME_PALETTES,
  buildCalendarIcs,
  computeWcagContrast,
  detectScriptMeta,
  formatIsoDateLocalized,
  inspectExternalPeerManifest,
  invokeLocalSiteAction,
  isIsoDateInPast,
  loadAgenticBundle,
  redactSecret,
  redactSensitiveIds,
  runGraphFromNetwork,
} from "@/lib/agentic-runtime";
import { UI_COPY, type SupportedLang } from "@/lib/i18n";
import { toSimplifiedChinese } from "@/lib/zh-convert";
import { SAMPLE_MATRIX, type SampleTopic } from "@/lib/scenarios";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { CalmChecklist, DownloadRingButton, ExplicitConsentGate, StretchToggle } from "@/components/GuanmoControls";

type ViewMode = "reader" | "technical";
type ReaderStage = "input" | "card";

const LANG_OPTIONS: Array<{ id: SupportedLang; label: string }> = [
  { id: "nl", label: "Nederlands" },
  { id: "en", label: "English" },
  { id: "zh-Hant", label: "中文" },
  { id: "ar", label: "العربية" },
];

const HERO_TITLES: Record<SupportedLang, string> = {
  nl: "Plak een lastige brief. Krijg 1 duidelijke stap.",
  en: "Paste a stressful letter. Get 1 clear next step.",
  "zh-Hant": "貼上讓你頭痛的信件，立刻得到 1 個清楚步驟。",
  ar: "الصق رسالتك الصعبة، واحصل على خطوة واحدة واضحة.",
};

const BACK_TO_INPUT_LABEL: Record<SupportedLang, string> = {
  nl: "Andere brief",
  en: "Another letter",
  "zh-Hant": "換一封信",
  ar: "رسالة أخرى",
};

const SAVE_SHARE_LABEL: Record<SupportedLang, string> = {
  nl: "Bewaren & delen (Agenda · Print · Kopieer)",
  en: "Save & share (Calendar · Print · Copy)",
  "zh-Hant": "儲存與分享（行事曆・列印・複製）",
  ar: "حفظ ومشاركة (التقويم · طباعة · نسخ)",
};

const VALID_THEMES = new Set<CalmTheme>(["warm-paper", "sage-mist", "calm-slate"]);
const SCALE_ORDER: TextScale[] = ["100", "112", "125", "150"];

declare global {
  interface Window {
    __CALMWEB_AGENT_TOOLS__?: {
      switch_accessible_theme: (theme: string) => { ok: boolean; theme?: CalmTheme; error?: string };
      emit_single_action_card: () => SingleActionCardResult | null;
      check_text_contrast: (fg: string, bg: string) => { ratio: number; level: string };
      inspect_peer_manifest: (url: string) => Promise<PeerInspectionResult>;
    };
  }
}

export function CalmWebPortal() {
  const [uiLang, setUiLang] = useState<SupportedLang>("nl");
  const [zhVariant, setZhVariant] = useState<"zh-Hant" | "zh-Hans">("zh-Hant");
  const [theme, setTheme] = useState<CalmTheme>("warm-paper");
  const [textScale, setTextScale] = useState<TextScale>("100");
  const [motionPref, setMotionPref] = useState<MotionPref>("gentle");
  const [viewMode, setViewMode] = useState<ViewMode>("reader");
  const [stage, setStage] = useState<ReaderStage>("input");
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>("");

  const [manifest, setManifest] = useState<AgentManifest | null>(null);
  const [network, setNetwork] = useState<NetworkDefinition | null>(null);
  const [links, setLinks] = useState<LinksManifest | null>(null);
  const [bundleError, setBundleError] = useState<string | null>(null);

  const [router, setRouter] = useState<RouterConfig>({
    provider: "local-extractive-engine",
    apiKey: "",
    model: "calmweb-extractive-v4",
  });
  const [byokConfirmedSignature, setByokConfirmedSignature] = useState<string | null>(null);

  // Clean empty default input — zero prefilled wall-of-text trap!
  const [activeSampleTopic, setActiveSampleTopic] = useState<SampleTopic | "cross" | null>(null);
  const [sourceText, setSourceText] = useState<string>("");
  const [savedUserDraft, setSavedUserDraft] = useState<string | null>(null);
  const [lastAnalyzedText, setLastAnalyzedText] = useState<string>("");
  const [isShowingSample, setIsShowingSample] = useState<boolean>(false);
  const [redactedBanner, setRedactedBanner] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [clipboardError, setClipboardError] = useState<string | null>(null);
  const [result, setResult] = useState<SingleActionCardResult | null>(null);
  const [selectedDateIdx, setSelectedDateIdx] = useState<number>(0);
  const [dateConfirmedForIcs, setDateConfirmedForIcs] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [peerConsentApproved, setPeerConsentApproved] = useState<boolean>(false);

  // In-place expandable drawers (Single-Action Card stays uncluttered!)
  const [openSteps, setOpenSteps] = useState<boolean>(false);
  const [openQuotes, setOpenQuotes] = useState<boolean>(false);
  const [openSave, setOpenSave] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const runIdRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const [peerUrl, setPeerUrl] = useState<string>("https://calmweb-gemeente-demo.vercel.app/civic_notice_helper");
  const [peerResult, setPeerResult] = useState<PeerInspectionResult | null>(null);

  const applyTheme = useCallback((next: CalmTheme) => {
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
    }
    try {
      window.localStorage.setItem("calmweb_theme", next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const applyScale = useCallback((next: TextScale) => {
    setTextScale(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-scale", next);
    }
    try {
      window.localStorage.setItem("calmweb_scale", next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const applyMotion = useCallback((next: MotionPref) => {
    setMotionPref(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-motion", next);
    }
    try {
      window.localStorage.setItem("calmweb_motion", next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const applyZhVariant = useCallback((next: "zh-Hant" | "zh-Hans") => {
    setZhVariant(next);
    if (typeof document !== "undefined" && document.documentElement.lang.startsWith("zh")) {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem("calmweb_zh_variant", next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const applyLang = useCallback((next: SupportedLang, variantOverride?: "zh-Hant" | "zh-Hans") => {
    setUiLang(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next === "zh-Hant" ? (variantOverride ?? zhVariant) : next;
      document.documentElement.dir = UI_COPY[next].dir;
    }
    try {
      window.localStorage.setItem("calmweb_lang", next);
    } catch {
      // Ignore storage restrictions
    }
  }, [zhVariant]);

  useEffect(() => {
    let initialLang: SupportedLang = "nl";
    let savedLang: SupportedLang | null = null;
    let savedZhVariant: "zh-Hant" | "zh-Hans" | null = null;
    let savedTheme: CalmTheme | null = null;
    let savedScale: TextScale | null = null;
    let savedMotion: MotionPref | null = null;

    try {
      savedLang = window.localStorage.getItem("calmweb_lang") as SupportedLang | null;
      savedZhVariant = window.localStorage.getItem("calmweb_zh_variant") as "zh-Hant" | "zh-Hans" | null;
      savedTheme = window.localStorage.getItem("calmweb_theme") as CalmTheme | null;
      savedScale = window.localStorage.getItem("calmweb_scale") as TextScale | null;
      savedMotion = window.localStorage.getItem("calmweb_motion") as MotionPref | null;
    } catch {
      // Storage blocked — fall back cleanly to system/media preferences
    }

    const resolvedZh: "zh-Hant" | "zh-Hans" =
      savedZhVariant === "zh-Hans" || savedZhVariant === "zh-Hant"
        ? savedZhVariant
        : typeof navigator !== "undefined" && /zh-(cn|sg|hans)/i.test(navigator.language || "")
          ? "zh-Hans"
          : "zh-Hant";
    setZhVariant(resolvedZh);

    if (savedLang && (savedLang === "nl" || savedLang === "en" || savedLang === "zh-Hant" || savedLang === "ar")) {
      initialLang = savedLang;
    } else if (typeof navigator !== "undefined" && navigator.language) {
      const nav = navigator.language.toLowerCase();
      if (nav.startsWith("zh")) initialLang = "zh-Hant";
      else if (nav.startsWith("ar")) initialLang = "ar";
      else if (nav.startsWith("en")) initialLang = "en";
      else initialLang = "nl";
    }
    applyLang(initialLang, resolvedZh);

    if (savedTheme && VALID_THEMES.has(savedTheme)) {
      applyTheme(savedTheme);
    } else if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      applyTheme("calm-slate");
    }

    if (savedScale === "100" || savedScale === "112" || savedScale === "125" || savedScale === "150") {
      applyScale(savedScale);
    }

    if (savedMotion === "gentle" || savedMotion === "reduced") {
      applyMotion(savedMotion);
    } else if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      applyMotion("reduced");
    }

    loadAgenticBundle()
      .then(({ manifest: m, network: n, links: l }) => {
        setManifest(m);
        setNetwork(n);
        setLinks(l);
      })
      .catch(() => {
        setBundleError(UI_COPY[initialLang].genericError);
      });

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [applyLang, applyTheme, applyScale, applyMotion]);

  useEffect(() => {
    window.__CALMWEB_AGENT_TOOLS__ = {
      switch_accessible_theme: (nextTheme: string) => {
        if (!VALID_THEMES.has(nextTheme as CalmTheme)) {
          return { ok: false, error: "Invalid theme. Allowed: warm-paper, sage-mist, calm-slate." };
        }
        applyTheme(nextTheme as CalmTheme);
        return { ok: true, theme: nextTheme as CalmTheme };
      },
      emit_single_action_card: () => result,
      check_text_contrast: (fg: string, bg: string) => {
        const res = invokeLocalSiteAction("check_text_contrast", { fg, bg });
        if (!res.ok) {
          return { ratio: 0, level: res.error };
        }
        return res.data as { ratio: number; level: string };
      },
      inspect_peer_manifest: async (url: string) => {
        setPeerUrl(url);
        setViewMode("technical");
        return {
          url,
          ok: false,
          pendingConsent: true,
          error: "Opened Technical details — user must explicitly approve via consent checkbox.",
        };
      },
    };
  }, [applyTheme, result]);

  const byokTargetHost =
    router.provider === "gemini"
      ? "generativelanguage.googleapis.com"
      : router.provider === "openai"
        ? "api.openai.com"
        : "";

  const currentByokSignature = byokTargetHost ? `${byokTargetHost}::${sourceText.trim()}` : null;
  const isByokConsentValid = Boolean(
    currentByokSignature && byokConfirmedSignature === currentByokSignature
  );

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const executeReader = async (
    textToRead: string,
    targetUiLang: SupportedLang,
    options?: { forceLocal?: boolean; isSample?: boolean; approvePeer?: boolean }
  ) => {
    if (!textToRead.trim() || !network) return;
    stopSpeech();

    const effectiveRouter: RouterConfig = options?.forceLocal
      ? { provider: "local-extractive-engine", apiKey: "", model: "calmweb-extractive-v4" }
      : router.provider === "local-extractive-engine"
        ? { provider: "local-extractive-engine", apiKey: "", model: "calmweb-extractive-v4" }
        : !isByokConsentValid && router.apiKey.trim()
          ? { provider: "local-extractive-engine", apiKey: "", model: "calmweb-extractive-v4" }
          : router;

    if (effectiveRouter.provider !== "local-extractive-engine" && effectiveRouter.apiKey.trim()) {
      setByokConfirmedSignature(null);
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const myRunId = ++runIdRef.current;

    const effectivePeerConsent =
      typeof options?.approvePeer === "boolean" ? options.approvePeer : peerConsentApproved;

    setRunning(true);
    setRunError(null);
    setSpeechError(null);
    setClipboardError(null);
    setDateConfirmedForIcs(false);
    try {
      const next = await runGraphFromNetwork(
        network,
        textToRead,
        theme,
        targetUiLang,
        effectiveRouter,
        {
          manifest,
          links,
          peerConsentApproved: effectivePeerConsent,
          signal: controller.signal,
          onSiteAction: (actionName, _args, actionResult) => {
            if (
              actionName === "switch_accessible_theme" &&
              actionResult &&
              typeof actionResult === "object" &&
              "theme" in actionResult
            ) {
              const nextTheme = (actionResult as { theme?: string }).theme;
              if (nextTheme === "warm-paper" || nextTheme === "sage-mist" || nextTheme === "calm-slate") {
                applyTheme(nextTheme);
              }
            }
          },
        }
      );
      if (myRunId !== runIdRef.current) return;
      setResult(next);
      setSelectedDateIdx(next.primaryDateIndex >= 0 ? next.primaryDateIndex : 0);
      setLastAnalyzedText(textToRead);
      setStage("card");
      window.setTimeout(() => resultHeadingRef.current?.focus(), 60);
      if (typeof options?.isSample === "boolean") {
        setIsShowingSample(options.isSample);
      }
      setLiveAnnouncement(`${next.headline}. ${next.primaryAction}`);
    } catch (err) {
      if (myRunId !== runIdRef.current) return;
      const rawMsg = err instanceof Error ? err.message : UI_COPY[targetUiLang].genericError;
      setRunError(redactSecret(rawMsg, effectiveRouter.apiKey));
    } finally {
      if (myRunId === runIdRef.current) {
        setRunning(false);
      }
    }
  };

  const handleSwitchUiLanguage = (lang: SupportedLang) => {
    applyLang(lang);
    setRedactedBanner(false);
    setSpeechError(null);
    if (!network) return;

    if (stage === "card") {
      if (isShowingSample && activeSampleTopic && activeSampleTopic !== "cross") {
        const matchedSample = SAMPLE_MATRIX[lang][activeSampleTopic];
        setSourceText(matchedSample.rawText);
        void executeReader(matchedSample.rawText, lang, { forceLocal: true, isSample: true });
      } else if (sourceText.trim()) {
        void executeReader(sourceText, lang, { forceLocal: true });
      }
    }
  };

  const handleStepScale = (delta: -1 | 1) => {
    const idx = SCALE_ORDER.indexOf(textScale);
    const nextIdx = Math.max(0, Math.min(SCALE_ORDER.length - 1, idx + delta));
    applyScale(SCALE_ORDER[nextIdx]);
  };

  const handleLoadTopicSample = (topic: SampleTopic) => {
    const sample = SAMPLE_MATRIX[uiLang][topic];
    if (!isShowingSample && sourceText.trim()) {
      setSavedUserDraft(sourceText);
    }
    setActiveSampleTopic(topic);
    setSourceText(sample.rawText);
    setRedactedBanner(false);
    setByokConfirmedSignature(null);
    setOpenSteps(false);
    setOpenQuotes(false);
    setOpenSave(false);
    void executeReader(sample.rawText, uiLang, { forceLocal: true, isSample: true });
  };

  const handleLoadCrossLangDemo = () => {
    const crossSample = uiLang === "nl" ? SAMPLE_MATRIX.en.clinic : SAMPLE_MATRIX.nl.tax;
    if (!isShowingSample && sourceText.trim()) {
      setSavedUserDraft(sourceText);
    }
    setActiveSampleTopic("cross");
    setSourceText(crossSample.rawText);
    setRedactedBanner(false);
    setByokConfirmedSignature(null);
    setOpenSteps(false);
    setOpenQuotes(false);
    setOpenSave(false);
    void executeReader(crossSample.rawText, uiLang, { forceLocal: true, isSample: true });
  };

  const handleUploadTxt = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size === 0 || file.size > 512 * 1024) {
      setRunError(UI_COPY[uiLang].uploadErrorEmpty);
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setRunError(UI_COPY[uiLang].uploadErrorEmpty);
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      if (!content.trim()) {
        setRunError(UI_COPY[uiLang].uploadErrorEmpty);
        return;
      }
      setRunError(null);
      setActiveSampleTopic(null);
      setIsShowingSample(false);
      setSourceText(content);
      setRedactedBanner(false);
      setByokConfirmedSignature(null);
      void executeReader(content, uiLang, { forceLocal: true, isSample: false });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleRedactPii = () => {
    const cleaned = redactSensitiveIds(sourceText);
    setSourceText(cleaned);
    setRedactedBanner(true);
    setByokConfirmedSignature(null);
    void executeReader(cleaned, uiLang, { forceLocal: true, isSample: false });
  };

  const handleBackToInput = () => {
    stopSpeech();
    setStage("input");
    if (isShowingSample) {
      setSourceText(savedUserDraft || "");
      setSavedUserDraft(null);
      setIsShowingSample(false);
      setActiveSampleTopic(null);
    }
    window.setTimeout(() => textareaRef.current?.focus(), 60);
  };

  const chosenDate = result?.extractedDates[selectedDateIdx] ?? null;
  const rawCopy = UI_COPY[uiLang];
  const isSimplifiedZh = uiLang === "zh-Hant" && zhVariant === "zh-Hans";
  const fmtZh = useCallback(
    (str: string) => (isSimplifiedZh ? toSimplifiedChinese(str) : str),
    [isSimplifiedZh]
  );
  const copy = isSimplifiedZh
    ? (Object.fromEntries(
        Object.entries(rawCopy).map(([k, v]) => {
          if (typeof v === "string") return [k, toSimplifiedChinese(v)];
          if (typeof v === "function") {
            return [k, (...args: unknown[]) => toSimplifiedChinese((v as (...a: unknown[]) => string)(...args))];
          }
          if (v && typeof v === "object") {
            return [
              k,
              Object.fromEntries(
                Object.entries(v as Record<string, string>).map(([sk, sv]) => [sk, toSimplifiedChinese(sv)])
              ),
            ];
          }
          return [k, v];
        })
      ) as typeof rawCopy)
    : rawCopy;
  const sourceScript = detectScriptMeta(sourceText);
  const currentPalette = THEME_PALETTES[theme];
  const measuredPairContrast = computeWcagContrast(currentPalette.text, currentPalette.canvas);

  const localizedChosenDate = chosenDate
    ? chosenDate.isAmbiguousFormat
      ? chosenDate.raw
      : /民國/.test(chosenDate.raw)
        ? `${chosenDate.raw} (${formatIsoDateLocalized(chosenDate.iso, result?.outputLang ?? uiLang)})`
        : /[٠-٩۰-۹]/.test(chosenDate.raw)
          ? chosenDate.raw
          : formatIsoDateLocalized(chosenDate.iso, result?.outputLang ?? uiLang)
    : null;
  const displayedHeadline =
    result &&
    chosenDate &&
    result.extractedDates.length > 1 &&
    selectedDateIdx !== result.primaryDateIndex
      ? `${chosenDate.isExplicitDeadline ? copy.deadlineLabel : copy.dateLabel}: ${localizedChosenDate}`
      : result?.headline ?? "";

  const isChosenDatePast = Boolean(chosenDate && !chosenDate.isAmbiguousFormat && isIsoDateInPast(chosenDate.iso));
  const canExportCalendar = Boolean(
    result &&
      result.confidence !== "needs_manual_check" &&
      chosenDate &&
      !chosenDate.isLetterDate &&
      !chosenDate.isAmbiguousFormat &&
      dateConfirmedForIcs
  );

  const handleReadAloud = () => {
    if (!result) return;
    setSpeechError(null);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechError(UI_COPY[uiLang].speechUnavailable);
      return;
    }
    if (speaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const c = UI_COPY[result.outputLang];
    const dateSpoken = chosenDate
      ? `${chosenDate.isExplicitDeadline ? c.deadlineLabel : c.dateLabel}: ${
          chosenDate.isAmbiguousFormat
            ? chosenDate.raw
            : formatIsoDateLocalized(chosenDate.iso, result.outputLang)
        }`
      : "";
    const amountSpoken = result.extractedAmounts
      .map((a) =>
        a.kind === "conditional_fee"
          ? `${a.raw} (${c.conditionalFeeTag})`
          : a.kind === "deposit_refund"
            ? `${a.raw} (${c.refundDepositTag})`
            : a.kind === "refund"
              ? `${a.raw} (${c.refundTag})`
              : a.kind === "historical_or_credited"
                ? `${a.raw} (${c.historicalAmountTag})`
                : a.raw
      )
      .join(", ");
    const warningParts = [
      chosenDate?.isAmbiguousFormat ? c.ambiguousDateWarning : "",
      isChosenDatePast ? c.pastDateWarning : "",
      result.hasNegation ? c.negationWarning : "",
      result.aiFactReverted ? c.aiFactMismatchNote : "",
    ].filter(Boolean);
    const sep = result.outputLang === "zh-Hant" ? "。" : ". ";
    const textToSpeak = [
      displayedHeadline,
      result.takeaway,
      ...warningParts,
      dateSpoken,
      amountSpoken ? `${c.amountLabel}: ${amountSpoken}` : "",
      result.primaryAction,
    ]
      .filter(Boolean)
      .join(sep);

    const targetLangTag =
      result.outputLang === "zh-Hant"
        ? "zh-TW"
        : result.outputLang === "ar"
          ? "ar-EG"
          : result.outputLang === "nl"
            ? "nl-NL"
            : "en-GB";
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = targetLangTag;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const prefix = targetLangTag.split("-")[0].toLowerCase();
    const localMatch = voices.find((v) => v.localService && v.lang.toLowerCase().startsWith(prefix));
    if (voices.length > 0 && !localMatch) {
      setSpeechError(UI_COPY[uiLang].speechUnavailable);
      return;
    }
    if (localMatch) utter.voice = localMatch;
    utter.rate = 0.94;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => {
      setSpeaking(false);
      setSpeechError(UI_COPY[uiLang].speechUnavailable);
    };
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleToggleChecklist = (id: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        checklist: prev.checklist.map((item) =>
          item.id === id ? { ...item, done: !item.done } : item
        ),
      };
    });
  };

  const handleDownloadIcs = () => {
    if (!result || !chosenDate || !canExportCalendar) return;
    try {
      const ics = buildCalendarIcs(result, chosenDate, displayedHeadline);
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "letter-reminder.ics";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : UI_COPY[uiLang].genericError);
    }
  };

  const handleCopySummary = async () => {
    if (!result) return;
    setClipboardError(null);
    const c = UI_COPY[result.outputLang];
    const amtText =
      result.extractedAmounts
        .map((a) =>
          a.kind === "conditional_fee"
            ? `${a.raw} (${c.conditionalFeeTag})`
            : a.kind === "deposit_refund"
              ? `${a.raw} (${c.refundDepositTag})`
              : a.kind === "refund"
                ? `${a.raw} (${c.refundTag})`
                : a.kind === "historical_or_credited"
                  ? `${a.raw} (${c.historicalAmountTag})`
                  : a.raw
        )
        .join(", ") || c.noAmountFound;
    const warnings = [
      result.hasNegation ? c.negationWarning : "",
      chosenDate?.isAmbiguousFormat ? c.ambiguousDateWarning : "",
      isChosenDatePast ? c.pastDateWarning : "",
    ].filter(Boolean);
    const lines = [
      displayedHeadline,
      result.takeaway,
      ...warnings,
      `${chosenDate?.isExplicitDeadline ? c.deadlineLabel : c.dateLabel}: ${localizedChosenDate ?? c.noDateFound}`,
      `${c.amountLabel}: ${amtText}`,
      `${c.nextStepLabel}: ${result.primaryAction}`,
      result.peerAdvice ? `${c.peerVerifiedTitle}: ${result.peerAdvice.guidance}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(lines);
      setCopiedSummary(true);
      setLiveAnnouncement(c.copied);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      setClipboardError(c.clipboardError);
    }
  };

  const handleApprovePeerOnCard = () => {
    setPeerConsentApproved(true);
    void executeReader(sourceText, uiLang, { approvePeer: true });
  };

  const handleConsentPeerInspect = async () => {
    const inspected = await inspectExternalPeerManifest(peerUrl, manifest, {
      userConsented: true,
      router,
      topic: result?.topic ?? "tax",
      outputLang: uiLang,
    });
    setPeerResult(inspected);
    setLiveAnnouncement(
      inspected.ok
        ? `${UI_COPY[uiLang].peerVerifiedTitle}: ${inspected.siteName}`
        : `${UI_COPY[uiLang].genericError} ${inspected.error ?? ""}`
    );
  };

  const sampleButtons: Array<{ topic: SampleTopic; label: string }> = [
    { topic: "tax", label: copy.sampleTopics.tax },
    { topic: "clinic", label: copy.sampleTopics.clinic },
    { topic: "lease", label: copy.sampleTopics.lease },
    { topic: "address", label: copy.sampleTopics.address },
  ];

  const completedSteps = result ? result.checklist.filter((c) => c.done).length : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <a href="#main-content" className="skip-link no-print">
        {copy.skipToMain}
      </a>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true" lang={uiLang}>
        {liveAnnouncement}
      </div>

      <header className="no-print mb-10 flex flex-wrap items-center justify-between gap-4 pb-4" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <h1 className="m-0">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setRunError(null);
              setStage("input");
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "auto" });
              }
            }}
            aria-label="CalmWeb — Home"
            className="quiet-btn inline-flex items-center gap-2.5 px-1.5 py-1 bg-transparent border-0 cursor-pointer text-start"
            style={{ minHeight: "44px", color: "var(--text-primary)" }}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: "var(--accent-primary)" }}
              aria-hidden={true}
            />
            <span className="editorial-display text-2xl font-bold tracking-tight">CalmWeb</span>
          </button>
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <ThemeSwitcher
            theme={theme}
            groupLabel={copy.themeGroupLabel}
            labels={{
              paper: copy.themePaper,
              softGreen: copy.themeSoftGreen,
              dark: copy.themeDark,
            }}
            onChange={applyTheme}
          />

          <label htmlFor="ui-lang-select" className="sr-only">
            {copy.langGroupLabel}
          </label>
          <select
            id="ui-lang-select"
            value={uiLang}
            onChange={(e) => handleSwitchUiLanguage(e.target.value as SupportedLang)}
            className="quiet-btn px-3 py-1.5 text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-strong)",
            }}
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          {uiLang === "zh-Hant" && (
            <StretchToggle
              leftLabel="简体"
              rightLabel="繁體"
              checked={zhVariant === "zh-Hant"}
              ariaLabel={zhVariant === "zh-Hans" ? "切换简体中文与繁体中文" : "切換簡體中文與繁體中文"}
              onChange={(isTrad) => applyZhVariant(isTrad ? "zh-Hant" : "zh-Hans")}
            />
          )}

          <div
            role="group"
            aria-label={copy.textSizeLabel}
            className="inline-flex items-center gap-0.5 p-0.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-ui)",
            }}
          >
            <button
              type="button"
              disabled={textScale === "100"}
              onClick={() => handleStepScale(-1)}
              aria-label={`${copy.textSizeLabel} ${copy.textSizeSmaller}`}
              className="quiet-btn px-2.5 py-1 text-sm font-bold cursor-pointer bg-transparent border-0"
              style={{
                minHeight: "44px",
                minWidth: "44px",
                color: "var(--text-primary)",
              }}
            >
              A-
            </button>
            <button
              type="button"
              disabled={textScale === "150"}
              onClick={() => handleStepScale(1)}
              aria-label={`${copy.textSizeLabel} ${copy.textSizeLarger} (${textScale}%)`}
              className="quiet-btn px-2.5 py-1 text-sm font-bold cursor-pointer border-0"
              style={{
                minHeight: "44px",
                minWidth: "44px",
                backgroundColor: textScale !== "100" ? "var(--bg-elevated)" : "transparent",
                color: textScale !== "100" ? "var(--accent-primary)" : "var(--text-primary)",
              }}
            >
              A+
            </button>
          </div>
        </div>
      </header>

      {bundleError && (
        <div
          role="alert"
          className="no-print mx-auto max-w-2xl mb-6 p-4 text-sm font-bold flex items-center gap-2"
          style={{
            borderRadius: "var(--radius-ui)",
            backgroundColor: "var(--accent-alert-soft)",
            color: "var(--accent-alert)",
            border: "1px solid var(--accent-alert)",
          }}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden={true} />
          <span>{bundleError}</span>
        </div>
      )}

      <main id="main-content" tabIndex={-1}>
        {viewMode === "reader" ? (
          stage === "input" ? (
            /* ============================================================
               STAGE A: 1-SECOND CLARITY CALM PASTE STAGE (ZERO CLUTTER)
               ============================================================ */
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="space-y-2">
                <h2 className="editorial-display text-3xl sm:text-4xl font-bold leading-tight m-0">
                  {fmtZh(HERO_TITLES[uiLang])}
                </h2>
                <p className="text-base font-normal m-0" style={{ color: "var(--text-secondary)" }}>
                  {copy.tagline}
                </p>
              </div>

              <section className="paper-sheet p-5 sm:p-6 space-y-4">
                <label htmlFor="letter-input" className="sr-only">
                  {copy.inputHeading}
                </label>
                <textarea
                  ref={textareaRef}
                  id="letter-input"
                  lang={sourceScript.lang}
                  dir={sourceScript.dir}
                  value={sourceText}
                  onChange={(e) => {
                    setSourceText(e.target.value);
                    setIsShowingSample(false);
                    setActiveSampleTopic(null);
                    setRunError(null);
                    setByokConfirmedSignature(null);
                  }}
                  rows={6}
                  className="w-full max-w-[65ch] p-4 text-base font-normal leading-relaxed resize-y"
                  style={{
                    borderRadius: "var(--radius-ui)",
                    backgroundColor: "var(--bg-canvas)",
                    color: "var(--text-primary)",
                    border: "1.5px solid var(--border-strong)",
                  }}
                  placeholder={copy.inputPlaceholder}
                />

                {runError && (
                  <p role="alert" className="text-sm font-bold m-0" style={{ color: "var(--accent-alert)" }}>
                    {runError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.md,text/plain"
                      onChange={handleUploadTxt}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="quiet-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-bold cursor-pointer"
                      style={{
                        backgroundColor: "var(--bg-canvas)",
                        color: "var(--text-primary)",
                        border: "1px solid var(--border-strong)",
                      }}
                    >
                      <Upload className="h-4 w-4 shrink-0" aria-hidden={true} />
                      <span>{copy.uploadFileButton}</span>
                    </button>
                    {sourceText.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSourceText("");
                          textareaRef.current?.focus();
                        }}
                        className="quiet-btn px-3 py-2 text-sm font-bold cursor-pointer"
                        style={{
                          backgroundColor: "transparent",
                          color: "var(--text-secondary)",
                          border: "1px solid var(--border-subtle)",
                        }}
                      >
                        {copy.clearButton}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={running || !sourceText.trim()}
                    onClick={() => void executeReader(sourceText, uiLang, { isSample: false })}
                    className="quiet-btn tactile-primary inline-flex items-center gap-2 px-6 py-3 text-base font-bold cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-on-primary)",
                      border: "1px solid var(--accent-primary)",
                    }}
                  >
                    <span>{running ? copy.readingButton : copy.readButton}</span>
                  </button>
                </div>
              </section>

              {/* Quiet 1-Click Examples below the calm sheet */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold" style={{ color: "var(--text-secondary)" }}>
                    {copy.loadSampleLabel}
                  </span>
                  {sampleButtons.map((sb) => (
                    <button
                      key={sb.topic}
                      type="button"
                      onClick={() => handleLoadTopicSample(sb.topic)}
                      className="quiet-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold cursor-pointer"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        color: "var(--text-primary)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <FileText className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} aria-hidden={true} />
                      <span>{sb.label}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleLoadCrossLangDemo}
                    className="quiet-btn inline-flex items-center gap-1.5 px-2 py-2 text-sm font-bold underline bg-transparent border-0 cursor-pointer"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    <Languages className="h-4 w-4 shrink-0" aria-hidden={true} />
                    <span>{copy.crossLangDemoButton}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ============================================================
               STAGE B: TRUE SINGLE-ACTION CARD UI (MAX 3-4 DATA POINTS)
               ============================================================ */
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="no-print flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleBackToInput}
                  className="quiet-btn inline-flex items-center gap-2 px-3 py-2 text-sm font-bold cursor-pointer bg-transparent border-0"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden={true} />
                  <span>{fmtZh(BACK_TO_INPUT_LABEL[uiLang])}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {result && (
                    <button
                      type="button"
                      onClick={handleReadAloud}
                      className="quiet-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-bold cursor-pointer"
                      style={{
                        backgroundColor: speaking ? "var(--accent-soft)" : "var(--bg-surface)",
                        color: speaking ? "var(--accent-primary)" : "var(--text-primary)",
                        border: "1px solid var(--border-strong)",
                      }}
                    >
                      {speaking ? (
                        <VolumeX className="h-4 w-4 shrink-0" aria-hidden={true} />
                      ) : (
                        <Volume2 className="h-4 w-4 shrink-0" aria-hidden={true} />
                      )}
                      <span>{speaking ? copy.stopReading : copy.readAloud}</span>
                    </button>
                  )}
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-normal"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} aria-hidden={true} />
                    <span>{isByokConsentValid && byokTargetHost ? copy.modeExternal(byokTargetHost) : copy.modeLocal}</span>
                  </span>
                </div>
              </div>

              {result && (
                <article
                  lang={result.outputLang === "zh-Hant" ? zhVariant : result.outputLang}
                  dir={result.outputDir}
                  className="paper-sheet p-6 sm:p-8 space-y-6"
                >
                  {/* 1. ONE UNMISTAKABLE DECISION FIRST — Editorial Serif Display, Zero Ugly Focus Box */}
                  <div className="space-y-3">
                    {result.confidence === "needs_manual_check" && (
                      <div
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-sm font-bold"
                        style={{
                          borderRadius: "var(--radius-ui)",
                          backgroundColor: "var(--accent-alert-soft)",
                          color: "var(--accent-alert)",
                        }}
                      >
                        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden={true} />
                        <span>{copy.unrecognizedHeadline}</span>
                      </div>
                    )}

                    <div className="text-sm font-bold" style={{ color: "var(--accent-primary)" }}>
                      {copy.nextStepLabel}
                    </div>

                    <h2
                      ref={resultHeadingRef}
                      tabIndex={-1}
                      className="heading-focus editorial-display text-2xl sm:text-3xl font-bold leading-snug m-0"
                    >
                      {fmtZh(result.primaryAction)}
                    </h2>

                    {speechError && (
                      <p role="alert" className="text-sm font-bold m-0" style={{ color: "var(--accent-alert)" }}>
                        {speechError}
                      </p>
                    )}

                    <p className="text-base font-normal m-0" style={{ color: "var(--text-secondary)" }}>
                      {fmtZh(result.takeaway)}
                    </p>

                    {/* ONE unmistakable primary button directly beneath the headline (even on samples, clearly labeled!) */}
                    {result.officialPortal && (
                      <div className="pt-1 flex flex-wrap items-center gap-3">
                        {isShowingSample ? (
                          <button
                            type="button"
                            onClick={() => setOpenQuotes(true)}
                            className="no-print quiet-btn tactile-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold cursor-pointer"
                            style={{
                              backgroundColor: "var(--accent-primary)",
                              color: "var(--accent-on-primary)",
                              border: "1px solid var(--accent-primary)",
                            }}
                          >
                            <span>{copy.openOfficialSite(result.officialPortal.name)} (Demo)</span>
                          </button>
                        ) : (
                          <a
                            href={result.officialPortal.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="no-print quiet-btn tactile-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
                            style={{
                              backgroundColor: "var(--accent-primary)",
                              color: "var(--accent-on-primary)",
                              textDecoration: "none",
                            }}
                          >
                            <span>{copy.openOfficialSite(result.officialPortal.name)}</span>
                            <span className="sr-only"> {copy.opensInNewTab}</span>
                            <ExternalLink className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden={true} />
                          </a>
                        )}
                        {isShowingSample && (
                          <span className="text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
                            {copy.samplePortalDemoNote}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 2. Clean 2-Stat Fact Strip (1 Date & 1 Amount with tabular-nums) */}
                  <dl
                    className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-2 m-0"
                    style={{
                      borderTop: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div>
                      <dt className="text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
                        {chosenDate?.isExplicitDeadline ? copy.deadlineLabel : copy.dateLabel}
                      </dt>
                      <dd className="mt-1 text-xl font-bold tabular-nums m-0">
                        {localizedChosenDate ?? copy.noDateFound}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
                        {copy.amountLabel}
                      </dt>
                      <dd className="mt-1 text-xl font-bold tabular-nums m-0 space-y-1">
                        {result.extractedAmounts.length > 0 ? (
                          result.extractedAmounts.map((amt, i) => (
                            <div key={i}>
                              <bdi dir="ltr">{amt.raw}</bdi>
                              {amt.kind === "conditional_fee" && (
                                <span className="ms-2 text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
                                  ({copy.conditionalFeeTag})
                                </span>
                              )}
                              {amt.kind === "deposit_refund" && (
                                <span className="ms-2 text-sm font-normal" style={{ color: "var(--accent-primary)" }}>
                                  ({copy.refundDepositTag})
                                </span>
                              )}
                              {amt.kind === "refund" && (
                                <span className="ms-2 text-sm font-normal" style={{ color: "var(--accent-primary)" }}>
                                  ({copy.refundTag})
                                </span>
                              )}
                              {amt.kind === "historical_or_credited" && (
                                <span className="ms-2 text-sm font-normal" style={{ color: "var(--text-secondary)" }}>
                                  ({copy.historicalAmountTag})
                                </span>
                              )}
                            </div>
                          ))
                        ) : (
                          <span>{copy.noAmountFound}</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {chosenDate?.isAmbiguousFormat && (
                    <p
                      className="p-3.5 text-sm font-bold m-0 flex items-start gap-2"
                      style={{
                        borderRadius: "var(--radius-ui)",
                        backgroundColor: "var(--accent-alert-soft)",
                        color: "var(--accent-alert)",
                      }}
                    >
                      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden={true} />
                      <span>{copy.ambiguousDateWarning}</span>
                    </p>
                  )}

                  {isChosenDatePast && (
                    <p
                      className="p-3.5 text-sm font-bold m-0 flex items-start gap-2"
                      style={{
                        borderRadius: "var(--radius-ui)",
                        backgroundColor: "var(--accent-alert-soft)",
                        color: "var(--accent-alert)",
                      }}
                    >
                      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden={true} />
                      <span>{copy.pastDateWarning}</span>
                    </p>
                  )}

                  {/* 3. Whisper-Quiet Editorial Hairline Drawers (Zero Wireframe Boxes!) */}
                  <div>
                    {result.peerAdvice ? (
                      <div className="editorial-drawer py-4 space-y-1.5 text-sm">
                        <div className="font-bold" style={{ color: "var(--accent-primary)" }}>
                          {copy.peerVerifiedTitle} · {result.peerAdvice.peerSiteName}
                        </div>
                        <p className="m-0 text-base font-normal" style={{ color: "var(--text-primary)" }}>
                          {fmtZh(result.peerAdvice.guidance)}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
                          <span>{copy.peerPrivacyNote}</span>
                          <a
                            href={result.peerAdvice.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-bold"
                            style={{ color: "var(--accent-primary)" }}
                          >
                            {result.peerAdvice.authority}
                          </a>
                        </div>
                      </div>
                    ) : (
                      result.peerAvailableUrl &&
                      result.topic !== "general" && (
                        <div className="no-print editorial-drawer">
                          <button
                            type="button"
                            onClick={handleApprovePeerOnCard}
                            className="quiet-btn flex w-full items-center justify-between py-3 px-1 text-sm font-bold cursor-pointer bg-transparent border-0"
                            style={{ color: "var(--accent-primary)" }}
                          >
                            <span>{copy.peerVerifyButton}</span>
                            <ChevronDown className="h-4 w-4 shrink-0 -rotate-90 rtl:rotate-90" aria-hidden={true} />
                          </button>
                        </div>
                      )
                    )}
                    {/* Drawer 1: Checklist */}
                    {result.checklist.length > 0 && (
                      <div className="editorial-drawer">
                        <button
                          type="button"
                          aria-expanded={openSteps}
                          onClick={() => setOpenSteps((v) => !v)}
                          className="quiet-btn flex w-full items-center justify-between py-3 px-1 text-sm font-bold cursor-pointer bg-transparent border-0"
                          style={{ color: "var(--text-primary)" }}
                        >
                          <span>
                            {copy.stepsLabel} ({completedSteps}/{result.checklist.length})
                          </span>
                          <ChevronDown
                            className="h-4 w-4 shrink-0"
                            style={{
                              transform: openSteps ? "rotate(180deg)" : "rotate(0deg)",
                              transition: "transform 180ms ease-out",
                            }}
                            aria-hidden={true}
                          />
                        </button>
                        {openSteps && (
                          <div className="drawer-reveal pb-3">
                            <CalmChecklist
                              items={result.checklist.map((item) => ({ ...item, label: fmtZh(item.label) }))}
                              onToggle={handleToggleChecklist}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Drawer 2: Verbatim Source Quotes & PII Redaction */}
                    <div className="editorial-drawer">
                      <button
                        type="button"
                        aria-expanded={openQuotes}
                        onClick={() => setOpenQuotes((v) => !v)}
                        className="quiet-btn flex w-full items-center justify-between py-3 px-1 text-sm font-bold cursor-pointer bg-transparent border-0"
                        style={{ color: "var(--text-primary)" }}
                      >
                        <span>
                          {copy.evidenceLabel} ({result.evidenceQuotes.length})
                        </span>
                        <ChevronDown
                          className="h-4 w-4 shrink-0"
                          style={{
                            transform: openQuotes ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 180ms ease-out",
                          }}
                          aria-hidden={true}
                        />
                      </button>
                      {openQuotes && (
                        <div className="drawer-reveal py-3 space-y-3">
                          {result.evidenceQuotes.map((quote, idx) => (
                            <blockquote
                              key={idx}
                              lang={result.sourceLang}
                              dir={result.sourceDir}
                              className="m-0 ps-4 py-1 text-base font-normal"
                              style={{
                                borderInlineStart: "3px solid var(--border-strong)",
                                color: "var(--text-secondary)",
                              }}
                            >
                              {result.sourceLang === "zh-Hant"
                                ? `「${quote}」`
                                : result.sourceLang === "ar"
                                  ? `«${quote}»`
                                  : `“${quote}”`}
                            </blockquote>
                          ))}
                          {result.hasPiiHint && (
                            <div className="pt-2 space-y-2">
                              <p className="m-0 text-sm" style={{ color: "var(--text-secondary)" }}>
                                {copy.piiReassurance}
                              </p>
                              <button
                                type="button"
                                onClick={handleRedactPii}
                                className="quiet-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold cursor-pointer"
                                style={{
                                  backgroundColor: "var(--accent-soft)",
                                  color: "var(--accent-primary)",
                                  border: "1px solid var(--accent-primary)",
                                }}
                              >
                                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden={true} />
                                <span>{copy.redactPiiButton}</span>
                              </button>
                            </div>
                          )}
                          {redactedBanner && (
                            <p role="status" className="text-sm font-bold m-0" style={{ color: "var(--accent-primary)" }}>
                              {copy.redactedNotice}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Drawer 3: Save & Share */}
                    <div className="no-print editorial-drawer">
                      <button
                        type="button"
                        aria-expanded={openSave}
                        onClick={() => setOpenSave((v) => !v)}
                        className="quiet-btn flex w-full items-center justify-between py-3 px-1 text-sm font-bold cursor-pointer bg-transparent border-0"
                        style={{ color: "var(--text-primary)" }}
                      >
                        <span>{fmtZh(SAVE_SHARE_LABEL[uiLang])}</span>
                        <ChevronDown
                          className="h-4 w-4 shrink-0"
                          style={{
                            transform: openSave ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 180ms ease-out",
                          }}
                          aria-hidden={true}
                        />
                      </button>
                      {openSave && (
                        <div className="drawer-reveal py-4 space-y-4">
                          {result.extractedDates.length > 1 && (
                            <fieldset className="border-0 p-0 m-0 space-y-2">
                              <legend className="text-sm font-bold" style={{ color: "var(--text-secondary)" }}>
                                {copy.chooseDeadlineLabel}
                              </legend>
                              <div className="flex flex-wrap gap-2">
                                {result.extractedDates.map((d, idx) => (
                                  <label
                                    key={`${d.iso}-${idx}`}
                                    className="radio-focus-ring quiet-btn inline-flex items-center gap-2 px-3 py-1.5 text-sm font-bold cursor-pointer"
                                    style={{
                                      backgroundColor:
                                        selectedDateIdx === idx ? "var(--accent-soft)" : "var(--bg-surface)",
                                      color:
                                        selectedDateIdx === idx ? "var(--accent-primary)" : "var(--text-primary)",
                                      border: `1px solid ${
                                        selectedDateIdx === idx ? "var(--accent-primary)" : "var(--border-strong)"
                                      }`,
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name="chosen-deadline-date"
                                      checked={selectedDateIdx === idx}
                                      onChange={() => {
                                        setSelectedDateIdx(idx);
                                        setDateConfirmedForIcs(false);
                                      }}
                                      className="h-5 w-5 shrink-0"
                                    />
                                    <span>
                                      {d.isAmbiguousFormat
                                        ? d.raw
                                        : formatIsoDateLocalized(d.iso, result.outputLang)}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </fieldset>
                          )}

                          {chosenDate &&
                            !chosenDate.isAmbiguousFormat &&
                            !chosenDate.isLetterDate &&
                            result.confidence !== "needs_manual_check" && (
                              <label className="quiet-btn inline-flex items-center gap-3 py-1 text-sm font-normal cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={dateConfirmedForIcs}
                                  onChange={(e) => setDateConfirmedForIcs(e.target.checked)}
                                  className="h-5 w-5 shrink-0"
                                />
                                <span>{copy.confirmDateForCalendar}</span>
                              </label>
                            )}

                          <div className="flex flex-wrap gap-2">
                            <DownloadRingButton
                              label={copy.addToCalendar}
                              doneLabel={copy.copied}
                              disabled={!canExportCalendar}
                              onClick={handleDownloadIcs}
                            />

                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="quiet-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-bold cursor-pointer"
                              style={{
                                backgroundColor: "var(--bg-surface)",
                                color: "var(--text-primary)",
                                border: "1px solid var(--border-strong)",
                              }}
                            >
                              <Printer className="h-4 w-4 shrink-0" aria-hidden={true} />
                              <span>{copy.printLarge}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleCopySummary()}
                              className="quiet-btn inline-flex items-center gap-2 px-3.5 py-2 text-sm font-bold cursor-pointer"
                              style={{
                                backgroundColor: "var(--bg-surface)",
                                color: "var(--text-primary)",
                                border: "1px solid var(--border-strong)",
                              }}
                            >
                              {copiedSummary ? (
                                <Check className="h-4 w-4 shrink-0" aria-hidden={true} />
                              ) : (
                                <Copy className="h-4 w-4 shrink-0" aria-hidden={true} />
                              )}
                              <span>{copiedSummary ? copy.copied : copy.copySummary}</span>
                            </button>
                          </div>

                          {!canExportCalendar &&
                            chosenDate &&
                            !chosenDate.isAmbiguousFormat &&
                            !chosenDate.isLetterDate &&
                            result.confidence !== "needs_manual_check" && (
                              <p className="text-sm font-normal m-0" style={{ color: "var(--text-secondary)" }}>
                                {copy.calendarDisabledHint}
                              </p>
                            )}

                          {clipboardError && (
                            <p role="alert" className="text-sm font-bold m-0" style={{ color: "var(--accent-alert)" }}>
                              {clipboardError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-sm font-normal m-0" style={{ color: "var(--text-secondary)" }}>
                    {copy.verifyOriginalNote}
                  </p>
                </article>
              )}
            </div>
          )
        ) : (
          /* ============================================================
             TECHNICAL DETAILS VIEW (OPEN AGENTIC WEB MANIFEST / BYOK / PEER)
             ============================================================ */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold m-0">{copy.techHeading}</h2>
              <button
                type="button"
                onClick={() => setViewMode("reader")}
                className="quiet-btn px-4 py-2 text-sm font-bold cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-on-primary)",
                }}
              >
                {copy.backToLetter}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="paper-sheet p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold m-0">{copy.techGraphHeading}</h3>
                  <div dir="ltr" className="flex flex-wrap gap-3 text-sm font-bold">
                    <a href="/agent-manifest.json" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--accent-primary)" }}>
                      /agent-manifest.json
                    </a>
                    <a href="/.well-known/agent-manifest.json" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--accent-primary)" }}>
                      /.well-known
                    </a>
                    <a href="/links.json" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--accent-primary)" }}>
                      /links.json
                    </a>
                  </div>
                </div>

                <div dir="ltr" className="space-y-2.5">
                  {result?.trace.map((step) => (
                    <div
                      key={step.id}
                      className="p-3 text-sm"
                      style={{
                        borderRadius: "var(--radius-ui)",
                        backgroundColor: "var(--bg-canvas)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong>{step.node}</strong>
                        <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                          {step.toolInvoked ? `tool: ${step.toolInvoked} · ` : ""}
                          {step.durationMs}ms
                        </span>
                      </div>
                      <p className="mt-1 text-sm m-0" style={{ color: "var(--text-secondary)" }}>
                        {step.summary}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2" style={{ borderTop: "1px solid var(--border-subtle)" }}>
                  <span className="text-sm font-bold" style={{ color: "var(--text-secondary)" }}>
                    {copy.motionLabel}
                  </span>
                  <div className="flex gap-2">
                    {(
                      [
                        { id: "gentle", label: copy.motionGentle },
                        { id: "reduced", label: copy.motionNone },
                      ] as Array<{ id: MotionPref; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={motionPref === opt.id}
                        onClick={() => applyMotion(opt.id)}
                        className="quiet-btn inline-flex items-center gap-1 px-3 py-1.5 text-sm font-bold cursor-pointer"
                        style={{
                          backgroundColor: motionPref === opt.id ? "var(--accent-primary)" : "var(--bg-canvas)",
                          color: motionPref === opt.id ? "var(--accent-on-primary)" : "var(--text-primary)",
                          border: "1px solid var(--border-strong)",
                        }}
                      >
                        {motionPref === opt.id && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden={true} />}
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <p dir="ltr" className="text-sm font-normal m-0" style={{ color: "var(--text-secondary)" }}>
                  Measured primary contrast: <strong>{measuredPairContrast}:1</strong> ({currentPalette.text} on {currentPalette.canvas}).
                </p>
              </section>

              <section className="paper-sheet p-6 space-y-6">
                <div className="space-y-3">
                  <h3 className="text-lg font-bold m-0">{copy.techRouterHeading}</h3>

                  <div className="space-y-3">
                    <div>
                      <label htmlFor="router-select" className="block text-sm font-bold mb-1">
                        {copy.techEngineLabel}
                      </label>
                      <select
                        id="router-select"
                        value={router.provider}
                        onChange={(e) => {
                          setByokConfirmedSignature(null);
                          setRouter((prev) => ({
                            ...prev,
                            provider: e.target.value as RouterConfig["provider"],
                            apiKey: "",
                            model:
                              e.target.value === "gemini"
                                ? "gemini-2.5-flash"
                                : e.target.value === "openai"
                                  ? "gpt-4o-mini"
                                  : "calmweb-extractive-v4",
                          }));
                        }}
                        className="block w-full px-3.5 py-2.5 text-sm font-normal truncate"
                        style={{
                          minHeight: "46px",
                          borderRadius: "var(--radius-ui)",
                          backgroundColor: "var(--bg-canvas)",
                          color: "var(--text-primary)",
                          border: "1.5px solid var(--border-strong)",
                        }}
                      >
                        <option value="local-extractive-engine">{copy.techEngineLocal}</option>
                        <option value="gemini">{copy.techEngineGemini}</option>
                        <option value="openai">{copy.techEngineOpenAi}</option>
                      </select>
                    </div>

                    {router.provider !== "local-extractive-engine" && (
                      <>
                        <div>
                          <label htmlFor="router-model" className="block text-sm font-bold mb-1">
                            {copy.techModelLabel}
                          </label>
                          <input
                            id="router-model"
                            type="text"
                            dir="ltr"
                            value={router.model}
                            onChange={(e) => setRouter((prev) => ({ ...prev, model: e.target.value }))}
                            className="block w-full px-3.5 py-2.5 text-sm font-normal"
                            style={{
                              minHeight: "46px",
                              borderRadius: "var(--radius-ui)",
                              backgroundColor: "var(--bg-canvas)",
                              color: "var(--text-primary)",
                              border: "1.5px solid var(--border-strong)",
                            }}
                          />
                        </div>

                        <div>
                          <label htmlFor="router-key" className="block text-sm font-bold mb-1">
                            {copy.techKeyLabel}
                          </label>
                          <input
                            id="router-key"
                            type="password"
                            dir="ltr"
                            autoComplete="off"
                            spellCheck={false}
                            value={router.apiKey}
                            onChange={(e) => setRouter((prev) => ({ ...prev, apiKey: e.target.value }))}
                            className="block w-full px-3.5 py-2.5 text-sm font-normal"
                            style={{
                              minHeight: "46px",
                              borderRadius: "var(--radius-ui)",
                              backgroundColor: "var(--bg-canvas)",
                              color: "var(--text-primary)",
                              border: "1.5px solid var(--border-strong)",
                            }}
                          />
                        </div>

                        <label className="quiet-btn inline-flex items-start gap-3 py-1 text-sm font-normal cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isByokConsentValid}
                            disabled={!currentByokSignature}
                            onChange={(e) =>
                              setByokConfirmedSignature(e.target.checked ? currentByokSignature : null)
                            }
                            className="mt-0.5 h-5 w-5 shrink-0"
                          />
                          <span>{copy.byokConsentText(byokTargetHost)}</span>
                        </label>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-5 space-y-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
                  <h3 className="text-lg font-bold m-0">{copy.techPeerHeading}</h3>

                  <div>
                    <label htmlFor="peer-url" className="block text-sm font-bold mb-1">
                      {copy.techPeerUrlLabel}
                    </label>
                    <input
                      id="peer-url"
                      type="text"
                      dir="ltr"
                      value={peerUrl}
                      onChange={(e) => setPeerUrl(e.target.value)}
                      className="block w-full px-3.5 py-2.5 text-sm font-normal"
                      style={{
                        minHeight: "46px",
                        borderRadius: "var(--radius-ui)",
                        backgroundColor: "var(--bg-canvas)",
                        color: "var(--text-primary)",
                        border: "1.5px solid var(--border-strong)",
                      }}
                    />
                  </div>

                  <ExplicitConsentGate
                    key={peerUrl}
                    checkboxLabel={copy.peerConsentCheck}
                    buttonLabel={copy.peerConsentButton}
                    onConfirm={() => void handleConsentPeerInspect()}
                  />

                  {peerResult && (
                    <div
                      role="status"
                      className="p-3.5 text-sm"
                      style={{
                        borderRadius: "var(--radius-ui)",
                        backgroundColor: "var(--bg-canvas)",
                        border: `1px solid ${peerResult.ok ? "var(--accent-primary)" : "var(--accent-alert)"}`,
                        color: peerResult.ok ? "var(--text-primary)" : "var(--accent-alert)",
                      }}
                    >
                      {peerResult.ok ? (
                        <div className="space-y-1">
                          <div>
                            <strong>{peerResult.siteName}</strong> (v{peerResult.manifestVersion} · {peerResult.networkCount} network · policy: {peerResult.peerPolicy})
                          </div>
                          {peerResult.instantiatedNetwork && (
                            <div dir="ltr" className="space-y-1 text-sm" style={{ color: "var(--text-secondary)" }}>
                              <div>
                                Instantiated graph: <strong>{peerResult.instantiatedNetwork.networkName}</strong> ({peerResult.instantiatedNetwork.nodeCount} nodes: {peerResult.instantiatedNetwork.nodes.join(" -> ")})
                              </div>
                              {peerResult.instantiatedNetwork.executedTraceSummary && (
                                <div>
                                  Live peer execution: {peerResult.instantiatedNetwork.executedTraceSummary}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>{peerResult.error}</div>
                      )}
                    </div>
                  )}

                  {links && (
                    <div className="pt-2 space-y-1.5">
                      <div className="text-sm font-bold" style={{ color: "var(--text-secondary)" }}>
                        {copy.techLinksHeading} (v{links.version})
                      </div>
                      {Object.entries(links.networks).map(([localNet, bindings]) =>
                        Object.entries(bindings).map(([alias, targetUrl]) => (
                          <div key={`${localNet}.${alias}`} dir="ltr" className="text-sm flex justify-between gap-2">
                            <strong>{localNet}.{alias}</strong>
                            <span className="truncate" style={{ color: "var(--text-secondary)" }}>
                              {targetUrl}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      <footer
        className="no-print mt-12 pt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
        style={{
          borderTop: "1px solid var(--border-subtle)",
          color: "var(--text-secondary)",
        }}
      >
        <span>CalmWeb · Open Agentic Web</span>
        <button
          type="button"
          onClick={() => setViewMode((m) => (m === "reader" ? "technical" : "reader"))}
          className="quiet-btn underline font-bold cursor-pointer bg-transparent border-0 px-2 py-2"
          style={{ color: "var(--accent-primary)" }}
        >
          {viewMode === "technical" ? copy.backToLetter : copy.technicalFooterLink}
        </button>
      </footer>
    </div>
  );
}
