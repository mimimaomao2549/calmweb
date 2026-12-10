export type SupportedLang = "en" | "nl" | "zh-Hant" | "ar";

export interface UiCopy {
  dir: "ltr" | "rtl";
  skipToMain: string;
  tagline: string;
  langGroupLabel: string;
  displayButton: string;
  themeGroupLabel: string;
  themeLabel: string;
  themePaper: string;
  themeSoftGreen: string;
  themeDark: string;
  textSizeLabel: string;
  motionLabel: string;
  motionGentle: string;
  motionNone: string;
  inputHeading: string;
  inputHelper: string;
  loadSampleLabel: string;
  sampleTopics: { tax: string; clinic: string; lease: string; address: string };
  crossLangDemoButton: string;
  uploadFileButton: string;
  clearButton: string;
  undoClear: string;
  restoreDraft: string;
  redactPiiButton: string;
  redactedNotice: string;
  inputPlaceholder: string;
  emptyInputHint: string;
  textSizeSmaller: string;
  textSizeLarger: string;
  speechUnavailable: string;
  pastDateWarning: string;
  modeLocal: string;
  modeExternal: (host: string) => string;
  readButton: string;
  readingButton: string;
  loadingText: string;
  sampleBadge: string;
  crossLangBadge: string;
  staleBanner: string;
  negationWarning: string;
  ambiguousDateWarning: string;
  deadlineLabel: string;
  dateLabel: string;
  amountLabel: string;
  conditionalFeeTag: string;
  refundTag: string;
  refundDepositTag: string;
  historicalAmountTag: string;
  peerVerifyButton: string;
  peerVerifiedTitle: string;
  peerPrivacyNote: string;
  samplePortalDemoNote: string;
  uploadErrorEmpty: string;
  clipboardError: string;
  calendarDisabledHint: string;
  nextStepLabel: string;
  stepsLabel: string;
  evidenceLabel: string;
  noDateFound: string;
  noAmountFound: string;
  chooseDeadlineLabel: string;
  confirmDateForCalendar: string;
  unrecognizedHeadline: string;
  unrecognizedTakeaway: string;
  unrecognizedAction: string;
  aiDraftBadge: string;
  aiFactMismatchNote: string;
  readAloud: string;
  stopReading: string;
  addToCalendar: string;
  printLarge: string;
  copySummary: string;
  copied: string;
  verifyOriginalNote: string;
  piiReassurance: string;
  piiByokBlocked: string;
  openOfficialSite: (name: string) => string;
  opensInNewTab: string;
  // Localized Technical Details View
  techHeading: string;
  techGraphHeading: string;
  techRouterHeading: string;
  techEngineLabel: string;
  techEngineLocal: string;
  techEngineGemini: string;
  techEngineOpenAi: string;
  techModelLabel: string;
  techKeyLabel: string;
  techPeerHeading: string;
  techPeerUrlLabel: string;
  techLinksHeading: string;
  byokConsentText: (host: string) => string;
  peerConsentCheck: string;
  peerConsentButton: string;
  technicalFooterLink: string;
  backToLetter: string;
  genericError: string;
}

export const UI_COPY: Record<SupportedLang, UiCopy> = {
  nl: {
    dir: "ltr",
    skipToMain: "Ga direct naar de inhoud",
    tagline: "Hulp bij brieven in duidelijke taal. In de lokale modus blijft uw tekst op uw eigen apparaat.",
    langGroupLabel: "Taal van de website",
    displayButton: "Weergave",
    themeGroupLabel: "Kleurthema kiezen",
    themeLabel: "Kleur:",
    themePaper: "Papier",
    themeSoftGreen: "Zacht groen",
    themeDark: "Donker",
    textSizeLabel: "Tekstgrootte:",
    motionLabel: "Beweging:",
    motionGentle: "Rustig",
    motionNone: "Geen",
    inputHeading: "Plak uw brief",
    inputHelper: "Plak uw brief, upload een .txt-bestand of kies een Nederlands voorbeeld.",
    loadSampleLabel: "Voorbeeld:",
    sampleTopics: { tax: "Belasting", clinic: "Ziekenhuis", lease: "Huur", address: "Adres" },
    crossLangDemoButton: "Test Engelse brief → NL",
    uploadFileButton: "Bestand (.txt)",
    clearButton: "Wissen",
    undoClear: "Wissen ongedaan maken",
    restoreDraft: "Mijn tekst herstellen",
    redactPiiButton: "Gevoelige gegevens onleesbaar maken",
    redactedNotice: "BSN, IBAN, e-mail, telefoon, postcode en namen zijn lokaal vervangen.",
    inputPlaceholder: "Plak hier de tekst van uw brief...",
    emptyInputHint: "Plak eerst een brief of kies hieronder een voorbeeld.",
    textSizeSmaller: "Kleiner",
    textSizeLarger: "Groter",
    speechUnavailable: "Voorlezen wordt door deze browser niet ondersteund of kon niet starten.",
    pastDateWarning: "Let op: deze datum ligt in het verleden. Controleer of dit de juiste herinneringsdatum is.",
    modeLocal: "Lokaal op uw apparaat",
    modeExternal: (host) => `Externe HTTPS-aanvraag naar ${host}`,
    readButton: "Bekijk samenvatting",
    readingButton: "Bezig met lezen...",
    loadingText: "Bezig met laden...",
    sampleBadge: "Voorbeeldbrief",
    crossLangBadge: "Andere taal → Nederlands",
    staleBanner: "De tekst is gewijzigd. Klik op 'Bekijk samenvatting' om bij te werken.",
    negationWarning:
      "Let op: in deze brief staat een ontkenning, annulering of uitzondering. Lees de letterlijke zinnen hieronder extra goed.",
    ambiguousDateWarning:
      "Deze cijferdatum kan op twee manieren worden gelezen (dag/maand of maand/dag). Controleer de originele brief.",
    deadlineLabel: "Uiterlijke datum",
    dateLabel: "Datum in brief",
    amountLabel: "Bedrag in brief",
    conditionalFeeTag: "voorwaardelijke kosten",
    refundTag: "terugbetaling",
    refundDepositTag: "terug te ontvangen borg",
    historicalAmountTag: "historisch / verrekend",
    peerVerifyButton: "Controleer wettelijke termijn via Civic Rules Peer (Belastingdienst / Gemeente)",
    peerVerifiedTitle: "Wettelijke procedure (via Open Agentic Web Peer)",
    peerPrivacyNote: "Alleen onderwerp verstuurd — uw brief blijft 100% op dit apparaat.",
    samplePortalDemoNote: "Voorbeeldlink (echte brieven openen het officiële portaal)",
    uploadErrorEmpty: "Dit bestand is leeg of groter dan 512 KB. Kies een .txt-bestand met tekst.",
    clipboardError: "Kopiëren naar klembord mislukt in deze browser.",
    calendarDisabledHint: "Vink eerst het datumvakje aan om een agendaherinnering op te slaan.",
    nextStepLabel: "Wat u moet doen",
    stepsLabel: "Stappen om af te vinken",
    evidenceLabel: "Letterlijke zinnen uit uw brief",
    noDateFound: "Geen datum gevonden — controleer brief",
    noAmountFound: "Geen bedrag gevonden",
    chooseDeadlineLabel: "Kies de datum voor uw herinnering:",
    confirmDateForCalendar: "Ik heb gecontroleerd dat deze datum klopt als herinnering",
    unrecognizedHeadline: "Controleer deze brief zelf",
    unrecognizedTakeaway:
      "We konden geen eenduidige actie of datum vaststellen. Lees de originele brief of vraag iemand om mee te kijken.",
    unrecognizedAction: "Controleer de originele brief of neem contact op met de afzender",
    aiDraftBadge: "AI-voorstel — controleer met originele brief",
    aiFactMismatchNote: "Het AI-voorstel bevatte niet-geverifieerde getallen en is teruggezet naar geverifieerde feiten.",
    readAloud: "Voorlezen",
    stopReading: "Stop voorlezen",
    addToCalendar: "Zet in agenda (.ics)",
    printLarge: "Afdrukken in grote letters",
    copySummary: "Kopieer samenvatting",
    copied: "Gekopieerd",
    verifyOriginalNote: "Controleer datums, voorwaarden en bedragen altijd met de originele brief.",
    piiReassurance:
      "Mogelijk BSN, IBAN of medisch gegeven herkend. In de lokale modus blijft alles op dit apparaat.",
    piiByokBlocked:
      "Externe verzending geblokkeerd: mogelijk BSN, IBAN of medisch gegeven herkend. Maak deze eerst onleesbaar of gebruik de lokale modus.",
    openOfficialSite: (name) => `Open ${name}`,
    opensInNewTab: "(opent in nieuw tabblad)",
    techHeading: "Technische details",
    techGraphHeading: "Gepubliceerde agent-graaf en uitvoering",
    techRouterHeading: "BYOK-router (optionele externe AI-verwerker)",
    techEngineLabel: "Uitvoeringsmodus",
    techEngineLocal: "Lokale extractor (op dit apparaat)",
    techEngineGemini: "Google Gemini (generativelanguage.googleapis.com)",
    techEngineOpenAi: "OpenAI API (api.openai.com)",
    techModelLabel: "Modelnaam",
    techKeyLabel: "API-sleutel (alleen in geheugen)",
    techPeerHeading: "Strikte Peer Manifest-controle",
    techPeerUrlLabel: "Peer manifest-URL",
    techLinksHeading: "Statische koppelingen (/links.json)",
    byokConsentText: (host) =>
      `Ik begrijp dat deze tekst eenmalig naar externe verwerker https://${host} wordt gestuurd, heb persoons- en medische gegevens verwijderd en geef toestemming.`,
    peerConsentCheck: "Ik geef toestemming om het manifest van deze URL op te halen",
    peerConsentButton: "Manifest ophalen",
    technicalFooterLink: "Over deze techniek",
    backToLetter: "Terug naar brief",
    genericError: "Kon deze brief niet verwerken. Controleer uw tekst en probeer opnieuw.",
  },
  en: {
    dir: "ltr",
    skipToMain: "Skip to main content",
    tagline: "Plain-language letter helper. Local mode keeps your text on your device.",
    langGroupLabel: "Website language",
    displayButton: "Display",
    themeGroupLabel: "Choose color theme",
    themeLabel: "Color:",
    themePaper: "Paper",
    themeSoftGreen: "Soft green",
    themeDark: "Dark",
    textSizeLabel: "Text size:",
    motionLabel: "Motion:",
    motionGentle: "Gentle",
    motionNone: "None",
    inputHeading: "Paste your letter",
    inputHelper: "Paste a letter, upload a .txt file, or try an English sample.",
    loadSampleLabel: "Sample:",
    sampleTopics: { tax: "Tax", clinic: "Clinic", lease: "Lease", address: "Address" },
    crossLangDemoButton: "Try Dutch letter → EN",
    uploadFileButton: "Upload .txt",
    clearButton: "Clear",
    undoClear: "Undo clear",
    restoreDraft: "Restore my draft",
    redactPiiButton: "Redact personal details",
    redactedNotice: "BSN, IBAN, email, phone, postcode, and names were redacted locally.",
    inputPlaceholder: "Paste your letter text here...",
    emptyInputHint: "Paste a letter or pick a sample below to see a summary.",
    textSizeSmaller: "Smaller",
    textSizeLarger: "Larger",
    speechUnavailable: "Read aloud is not supported by this browser or could not start.",
    pastDateWarning: "Note: this date is in the past. Check whether this is the right reminder date.",
    modeLocal: "Local on your device",
    modeExternal: (host) => `External HTTPS request to ${host}`,
    readButton: "Read this letter",
    readingButton: "Reading...",
    loadingText: "Loading...",
    sampleBadge: "Sample letter",
    crossLangBadge: "Foreign letter → English",
    staleBanner: "Text changed. Click 'Read this letter' to update this summary.",
    negationWarning:
      "Careful: this letter contains a negation, cancellation, or exception. Read the exact quoted lines closely.",
    ambiguousDateWarning:
      "This numeric date could be day/month or month/day. Verify against the original letter before saving a reminder.",
    deadlineLabel: "Deadline",
    dateLabel: "Date in letter",
    amountLabel: "Amount in letter",
    conditionalFeeTag: "conditional fee",
    refundTag: "refund",
    refundDepositTag: "deposit refund",
    historicalAmountTag: "historical / credited",
    peerVerifyButton: "Check statutory rule via Civic Rules Peer (Belastingdienst / Municipality)",
    peerVerifiedTitle: "Statutory procedure (via Open Agentic Web Peer)",
    peerPrivacyNote: "Only nonsensitive topic sent — your letter stays 100% on this device.",
    samplePortalDemoNote: "Demo portal link (real letters open the verified official portal)",
    uploadErrorEmpty: "This file is empty or exceeds 512 KB. Choose a plain .txt file with text.",
    clipboardError: "Could not copy to clipboard in this browser.",
    calendarDisabledHint: "Tick the date confirmation box above to enable calendar export.",
    nextStepLabel: "What you need to do",
    stepsLabel: "Steps to check off",
    evidenceLabel: "Exact lines from your letter",
    noDateFound: "No date found — check original",
    noAmountFound: "No amount found",
    chooseDeadlineLabel: "Select the date for your reminder:",
    confirmDateForCalendar: "I confirmed this date is the right reminder date",
    unrecognizedHeadline: "Check this letter carefully",
    unrecognizedTakeaway:
      "We could not reliably confirm an active action or date. Read the original letter or ask someone you trust.",
    unrecognizedAction: "Check the original letter or contact the sender",
    aiDraftBadge: "AI draft — verify against original letter",
    aiFactMismatchNote: "The AI draft introduced unverified numbers and was reverted to locally verified facts.",
    readAloud: "Read aloud",
    stopReading: "Stop reading",
    addToCalendar: "Add reminder (.ics)",
    printLarge: "Print large text",
    copySummary: "Copy summary",
    copied: "Copied",
    verifyOriginalNote: "Always confirm dates, conditions, and amounts against your original letter.",
    piiReassurance:
      "Possible BSN, IBAN, or medical identifier detected. Local mode keeps your text on this device.",
    piiByokBlocked:
      "External BYOK blocked: possible BSN, IBAN, or clinical identifier detected. Redact sensitive details or use Local mode.",
    openOfficialSite: (name) => `Open ${name}`,
    opensInNewTab: "(opens in new tab)",
    techHeading: "Technical details",
    techGraphHeading: "Published Agent Graph & Execution Trace",
    techRouterHeading: "BYOK Router (Optional External AI Processor)",
    techEngineLabel: "Execution engine",
    techEngineLocal: "Local Extractor (On-device)",
    techEngineGemini: "Google Gemini (generativelanguage.googleapis.com)",
    techEngineOpenAi: "OpenAI API (api.openai.com)",
    techModelLabel: "Model",
    techKeyLabel: "API key (memory only)",
    techPeerHeading: "Strict Peer Manifest Inspector",
    techPeerUrlLabel: "Peer manifest URL",
    techLinksHeading: "Static bindings (/links.json)",
    byokConsentText: (host) =>
      `I understand this text will be sent once to external processor https://${host}, I have removed personal or medical data, and I consent.`,
    peerConsentCheck: "I consent to fetching the peer manifest from this URL",
    peerConsentButton: "Inspect peer manifest",
    technicalFooterLink: "Technical details",
    backToLetter: "Back to letter",
    genericError: "Could not read this letter. Check your text and try again.",
  },
  "zh-Hant": {
    dir: "ltr",
    skipToMain: "直接跳到主要內容",
    tagline: "白話信件閱讀助手。本地模式下，您的信件只留在本機。",
    langGroupLabel: "介面語言",
    displayButton: "顯示設定",
    themeGroupLabel: "選擇配色主題",
    themeLabel: "配色：",
    themePaper: "紙白",
    themeSoftGreen: "柔和綠",
    themeDark: "深色",
    textSizeLabel: "文字大小：",
    motionLabel: "動畫：",
    motionGentle: "柔和",
    motionNone: "關閉",
    inputHeading: "貼上您的信件",
    inputHelper: "貼上信件、上傳 .txt 檔，或點選繁體中文範例。",
    loadSampleLabel: "範例：",
    sampleTopics: { tax: "稅務", clinic: "門診", lease: "租屋", address: "地址" },
    crossLangDemoButton: "試讀荷蘭文稅單 → 中文",
    uploadFileButton: "匯入 .txt",
    clearButton: "清空",
    undoClear: "復原清空內容",
    restoreDraft: "復原我的原稿",
    redactPiiButton: "一鍵遮蔽個資",
    redactedNotice: "已於本機遮蔽 BSN、IBAN、信箱、電話、郵遞區號與姓名。",
    inputPlaceholder: "請在此貼上信件內容...",
    emptyInputHint: "請先貼上信件內容，或點選下方範例。",
    textSizeSmaller: "縮小",
    textSizeLarger: "放大",
    speechUnavailable: "此瀏覽器不支援語音朗讀，或朗讀啟動失敗。",
    pastDateWarning: "注意：這個日期已過去，請確認是否仍要加入行事曆提醒。",
    modeLocal: "本機離線處理（不傳送）",
    modeExternal: (host) => `外部 HTTPS 傳送至 ${host}`,
    readButton: "整理這封信",
    readingButton: "整理中...",
    loadingText: "載入中...",
    sampleBadge: "範例信件",
    crossLangBadge: "外語原信 → 中文說明",
    staleBanner: "原文已修改，請點「整理這封信」更新摘要。",
    negationWarning:
      "注意：這封信含有否定、取消或作廢字眼。請務必逐字核對下方原句再行動。",
    ambiguousDateWarning:
      "信中的數字日期可能有日／月順序歧義，請先對照原信再加入行事曆。",
    deadlineLabel: "截止日期",
    dateLabel: "信中日期",
    amountLabel: "信中金額",
    conditionalFeeTag: "條件性費用",
    refundTag: "退還款項",
    refundDepositTag: "退還押金",
    historicalAmountTag: "歷史／已折抵",
    peerVerifyButton: "透過官方規則 Peer 查詢荷蘭法定期限（稅務局／市政府）",
    peerVerifiedTitle: "荷蘭法定程序參考（來自 Open Agentic Web Peer）",
    peerPrivacyNote: "僅傳送非敏感主題分類，您的原信 100% 留在本機。",
    samplePortalDemoNote: "範例示範連結（真實信件會開啟對應官方網站）",
    uploadErrorEmpty: "此檔案為空或超過 512 KB，請選擇含文字的 .txt 檔。",
    clipboardError: "此瀏覽器無法存取剪貼簿，請手動選取複製。",
    calendarDisabledHint: "請先勾選上方的日期確認方塊，才能匯出行事曆提醒。",
    nextStepLabel: "這封信要您做的事",
    stepsLabel: "逐項勾選完成",
    evidenceLabel: "原信對應句子（供核對）",
    noDateFound: "未找到明確日期（請核對原信）",
    noAmountFound: "未找到金額",
    chooseDeadlineLabel: "請選擇要加入提醒的日期：",
    confirmDateForCalendar: "我已核對這是正確的提醒日期",
    unrecognizedHeadline: "建議人工核對這封信",
    unrecognizedTakeaway:
      "無法可靠確認有效的行動或日期。請直接查看原信，或請信任的親友協助確認。",
    unrecognizedAction: "核對原信重點，或直接聯繫寄件單位",
    aiDraftBadge: "AI 草稿 — 請務必對照原信核對",
    aiFactMismatchNote: "AI 草稿出現未經驗證的日期或金額，已自動退回本機驗證結果。",
    readAloud: "語音朗讀",
    stopReading: "停止朗讀",
    addToCalendar: "加入行事曆提醒 (.ics)",
    printLarge: "列印大字版",
    copySummary: "複製摘要",
    copied: "已複製",
    verifyOriginalNote: "日期、條件與金額請務必對照原信確認。",
    piiReassurance:
      "偵測到疑似 BSN、IBAN 或醫療識別字眼。本地模式只留在這台裝置上，不會傳出去。",
    piiByokBlocked:
      "已阻擋外部傳送：偵測到疑似 BSN、IBAN 或醫療識別字眼。請先點「一鍵遮蔽」或改用本地模式。",
    openOfficialSite: (name) => `前往 ${name}`,
    opensInNewTab: "（將在新分頁開啟）",
    techHeading: "技術資訊",
    techGraphHeading: "公開 Agent 圖譜與執行紀錄",
    techRouterHeading: "BYOK 路由器（選用外部 AI 處理服務）",
    techEngineLabel: "執行引擎",
    techEngineLocal: "本機抽取器（離線）",
    techEngineGemini: "Google Gemini (generativelanguage.googleapis.com)",
    techEngineOpenAi: "OpenAI API (api.openai.com)",
    techModelLabel: "模型名稱",
    techKeyLabel: "API 金鑰（僅留於記憶體）",
    techPeerHeading: "嚴格 Peer Manifest 檢查器",
    techPeerUrlLabel: "Peer Manifest 網址",
    techLinksHeading: "靜態連結綁定 (/links.json)",
    byokConsentText: (host) =>
      `我了解此文字將單次傳送至外部處理商 https://${host}，且已移除個人與醫療敏感資訊並同意傳送。`,
    peerConsentCheck: "我同意從此網址讀取外部 Peer Manifest",
    peerConsentButton: "讀取外部 Manifest",
    technicalFooterLink: "技術資訊",
    backToLetter: "回到信件閱讀",
    genericError: "無法處理這封信，請檢查內容後重試。",
  },
  ar: {
    dir: "rtl",
    skipToMain: "انتقل مباشرة إلى المحتوى",
    tagline: "مساعد لقراءة الرسائل بلغة واضحة. في الوضع المحلي يبقى نصك على جهازك فقط.",
    langGroupLabel: "لغة الموقع",
    displayButton: "العرض",
    themeGroupLabel: "اختر لون العرض",
    themeLabel: "اللون:",
    themePaper: "ورقي",
    themeSoftGreen: "أخضر هادئ",
    themeDark: "داكن",
    textSizeLabel: "حجم الخط:",
    motionLabel: "الحركة:",
    motionGentle: "خفيفة",
    motionNone: "بدون",
    inputHeading: "الصق رسالتك هنا",
    inputHelper: "الصق رسالتك أو ارفع ملف .txt أو اختر مثالاً باللغة العربية.",
    loadSampleLabel: "مثال:",
    sampleTopics: { tax: "ضرائب", clinic: "عيادة", lease: "إيجار", address: "عنوان" },
    crossLangDemoButton: "جرّب رسالة هولندية ← عربي",
    uploadFileButton: "رفع .txt",
    clearButton: "مسح",
    undoClear: "تراجع عن المسح",
    restoreDraft: "استعادة نصي السابق",
    redactPiiButton: "إخفاء البيانات الشخصية",
    redactedNotice: "تم إخفاء BSN وIBAN والبريد والهاتف والرمز البريدي والأسماء محلياً.",
    inputPlaceholder: "الصق نص الرسالة هنا...",
    emptyInputHint: "الصق رسالتك أو اختر مثالاً أدناه لعرض الملخص.",
    textSizeSmaller: "تصغير",
    textSizeLarger: "تكبير",
    speechUnavailable: "القراءة الصوتية غير مدعومة في هذا المتصفح أو تعذر تشغيلها.",
    pastDateWarning: "تنبيه: هذا التاريخ في الماضي. تأكد مما إذا كان هذا هو تاريخ التذكير الصحيح.",
    modeLocal: "محلي على جهازك فقط",
    modeExternal: (host) => `إرسال خارجي عبر HTTPS إلى ${host}`,
    readButton: "لخّص الرسالة",
    readingButton: "جارٍ القراءة...",
    loadingText: "جارٍ التحميل...",
    sampleBadge: "رسالة تجريبية",
    crossLangBadge: "رسالة أجنبية ← شرح بالعربية",
    staleBanner: "تم تعديل النص. اضغط على «لخّص الرسالة» لتحديث الملخص.",
    negationWarning:
      "انتبه: تحتوي الرسالة على نفي أو إلغاء أو استثناء. اقرأ الجمل الأصلية بدقة قبل التنفيذ.",
    ambiguousDateWarning:
      "قد يُقرأ هذا التاريخ الرقمي بطريقتين (يوم/شهر أو شهر/يوم). تحقق من الرسالة الأصلية.",
    deadlineLabel: "الموعد النهائي",
    dateLabel: "التاريخ في الرسالة",
    amountLabel: "المبلغ في الرسالة",
    conditionalFeeTag: "رسوم مشروطة",
    refundTag: "مبلغ مسترد",
    refundDepositTag: "تأمين مسترد",
    historicalAmountTag: "مبلغ سابق / مسوّى",
    peerVerifyButton: "تحقق من المهلة القانونية عبر Peer القواعد الرسمية (الضرائب / البلدية)",
    peerVerifiedTitle: "الإجراء القانوني (عبر Open Agentic Web Peer)",
    peerPrivacyNote: "يُرسل الموضوع العام فقط — تبقى رسالتك 100% على جهازك.",
    samplePortalDemoNote: "رابط تجريبي (الرسائل الحقيقية تفتح البوابة الرسمية)",
    uploadErrorEmpty: "هذا الملف فارغ أو أكبر من 512 كيلوبايت. اختر ملف .txt يحتوي على نص.",
    clipboardError: "تعذر النسخ إلى الحافظة في هذا المتصفح.",
    calendarDisabledHint: "فعّل مربع تأكيد التاريخ أعلاه لتفعيل تصدير التقويم.",
    nextStepLabel: "المطلوب منك",
    stepsLabel: "خطوات المتابعة",
    evidenceLabel: "الجمل المطابقة من رسالتك",
    noDateFound: "لم يُعثر على تاريخ — راجع الرسالة",
    noAmountFound: "لم يُعثر على مبلغ",
    chooseDeadlineLabel: "اختر التاريخ للتذكير:",
    confirmDateForCalendar: "تأكدت أن هذا التاريخ هو الصحيح للتذكير",
    unrecognizedHeadline: "راجع هذه الرسالة بعناية",
    unrecognizedTakeaway:
      "لم نتمكن من تأكيد إجراء أو موعد فعّال بثقة. يرجى مراجعة الرسالة الأصلية أو سؤال شخص تثق به.",
    unrecognizedAction: "راجع الرسالة الأصلية أو تواصل مع الجهة المرسلة",
    aiDraftBadge: "مسودة ذكاء اصطناعي — تحقق من النص الأصلي",
    aiFactMismatchNote: "احتوت مسودة الذكاء الاصطناعي على أرقام غير مؤكدة وتم الرجوع إلى الحقائق المستخرجة محلياً.",
    readAloud: "قراءة صوتية",
    stopReading: "إيقاف القراءة",
    addToCalendar: "إضافة تذكير للتقويم (.ics)",
    printLarge: "طباعة بخط كبير",
    copySummary: "نسخ الملخص",
    copied: "تم النسخ",
    verifyOriginalNote: "تحقق دائماً من التواريخ والشروط والمبالغ مقارنة بالرسالة الأصلية.",
    piiReassurance:
      "تم رصد رقم BSN أو IBAN أو معلومة طبية محتملة. في الوضع المحلي يبقى النص على جهازك فقط.",
    piiByokBlocked:
      "تم منع الإرسال الخارجي: تم رصد رقم BSN أو IBAN أو بيانات طبية محتملة. أخفِها أولاً أو استخدم الوضع المحلي.",
    openOfficialSite: (name) => `فتح ${name}`,
    opensInNewTab: "(يفتح في نافذة جديدة)",
    techHeading: "التفاصيل التقنية",
    techGraphHeading: "مخطط الوكلاء المنشور وسجل التنفيذ",
    techRouterHeading: "موجه BYOK (معالج ذكاء اصطناعي خارجي اختياري)",
    techEngineLabel: "محرك التنفيذ",
    techEngineLocal: "المستخرج المحلي (على الجهاز)",
    techEngineGemini: "Google Gemini (generativelanguage.googleapis.com)",
    techEngineOpenAi: "OpenAI API (api.openai.com)",
    techModelLabel: "اسم النموذج",
    techKeyLabel: "مفتاح API (في الذاكرة فقط)",
    techPeerHeading: "فاحص Peer Manifest الصارم",
    techPeerUrlLabel: "رابط Peer Manifest",
    techLinksHeading: "الروابط الثابتة (/links.json)",
    byokConsentText: (host) =>
      `أفهم أن هذا النص سيُرسل مرة واحدة إلى المعالج الخارجي https://${host}، وقد أزلت البيانات الشخصية والطبية وأوافق على الإرسال.`,
    peerConsentCheck: "أوافق على جلب ملف التعريف (Manifest) من هذا الرابط",
    peerConsentButton: "جلب ملف التعريف",
    technicalFooterLink: "التفاصيل التقنية",
    backToLetter: "العودة إلى الرسالة",
    genericError: "تعذرت قراءة هذه الرسالة. تحقق من النص وحاول مجدداً.",
  },
};
