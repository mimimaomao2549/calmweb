import type { SupportedLang } from "@/lib/i18n";

export type SampleTopic = "tax" | "clinic" | "lease" | "address";

export interface DemoScenario {
  topic: SampleTopic;
  lang: SupportedLang;
  dir: "ltr" | "rtl";
  rawText: string;
}

/**
 * 16 authentic, factually accurate synthetic sample letters (4 topics x 4 languages).
 * Clicking any sample in a given UI language ALWAYS loads a letter in THAT language.
 * Cross-lingual reading (e.g. Dutch tax letter explained in Chinese/Arabic/English)
 * is offered via an explicit, intentional "Cross-language demo" button.
 */
export const SAMPLE_MATRIX: Record<SupportedLang, Record<SampleTopic, DemoScenario>> = {
  nl: {
    tax: {
      topic: "tax",
      lang: "nl",
      dir: "ltr",
      rawText:
        "DEFINITIEVE AANSLAG 2026 (Voorbeeldtekst) — Op grond van artikel 11 van de Algemene wet inzake rijksbelastingen is uw definitieve aanslag inkomstenbelasting vastgesteld. Het te betalen bedrag is EUR 412,00. Betaal dit bedrag uiterlijk op 28 januari 2027 of controleer uw gegevens via MijnBelastingdienst. Houd uw DigiD bij de hand.",
    },
    clinic: {
      topic: "clinic",
      lang: "nl",
      dir: "ltr",
      rawText:
        "AFSPRAAKBEVESTIGING POLIKLINIEK (Voorbeeldtekst) — Uw afspraak op de polikliniek Interne Geneeskunde staat gepland op 19 januari 2027 om 08:45. U moet 10 uur vóór aankomst nuchter zijn (alleen helder water is toegestaan). Neem uw identiteitsbewijs en zorgpas mee. Meld een wijziging minstens 48 uur van tevoren om een no-show boete van EUR 45,00 te voorkomen.",
    },
    lease: {
      topic: "lease",
      lang: "nl",
      dir: "ltr",
      rawText:
        "HUUROPZEGGING EN BORG (Voorbeeldtekst) — Conform artikel 14 van het huurcontract dient u de schriftelijke opzegging en sleuteloverdracht uiterlijk op 15 februari 2027 af te ronden. Fotografeer samen de meterstanden voor gas, water en elektriciteit. De waarborgsom van EUR 1.850,00 wordt binnen 14 kalenderdagen na eindinspectie teruggestort.",
    },
    address: {
      topic: "address",
      lang: "nl",
      dir: "ltr",
      rawText:
        "ADRESWIJZIGING GEMEENTE (Voorbeeldtekst) — Geef uw nieuwe woonadres uiterlijk op 28 januari 2027 door bij uw gemeente (met DigiD of aan de balie). Als u uw adres niet op tijd doorgeeft, kan een bestuurlijke boete van EUR 45,00 worden opgelegd. Neem een geldig identiteitsbewijs mee bij bezoek aan de balie.",
    },
  },
  en: {
    tax: {
      topic: "tax",
      lang: "en",
      dir: "ltr",
      rawText:
        "PROVISIONAL TAX ASSESSMENT 2026 (Sample) — Your provisional income tax assessment has been recalculated. The payable balance is EUR 412.00. Pay this amount or submit a revised income estimate via MijnBelastingdienst no later than 28 January 2027. Keep your DigiD login ready.",
    },
    clinic: {
      topic: "clinic",
      lang: "en",
      dir: "ltr",
      rawText:
        "OUTPATIENT APPOINTMENT (Sample) — Your diagnostic consultation is scheduled for 19 January 2027 at 08:45. Please fast (clear water only) for 10 hours before arrival. Bring your photo ID and health insurance card. Notify the clinic at least 48 hours ahead if you need to reschedule to avoid a EUR 45.00 no-show fee.",
    },
    lease: {
      topic: "lease",
      lang: "en",
      dir: "ltr",
      rawText:
        "LEASE TERMINATION & DEPOSIT (Sample) — Under section 14 of your lease, submit written move-out notice and complete key handover no later than 15 February 2027. Take joint photos of the gas, water, and electricity meters. Your security deposit of EUR 1,850.00 will be returned within 14 calendar days after final inspection.",
    },
    address: {
      topic: "address",
      lang: "en",
      dir: "ltr",
      rawText:
        "MUNICIPAL ADDRESS REGISTRATION (Sample) — Register your new residential address with your municipality (Gemeente) using DigiD no later than 28 January 2027. Late registration may result in an administrative fee of EUR 45.00. Bring valid photo ID if visiting in person.",
    },
  },
  "zh-Hant": {
    tax: {
      topic: "tax",
      lang: "zh-Hant",
      dir: "ltr",
      rawText:
        "【2026 年度暫估所得稅通知（範例）】您的暫估所得稅已重新核算，應繳餘額為 EUR 412.00。請於 2027 年 1 月 28 日前透過 MijnBelastingdienst 完成繳款，或提交修正後的收入估算。辦理前請備妥您的 DigiD。",
    },
    clinic: {
      topic: "clinic",
      lang: "zh-Hant",
      dir: "ltr",
      rawText:
        "【醫院門診檢查預約通知（範例）】您的內科門診預約時間為 2027 年 1 月 19 日 08:45。報到前請禁食 10 小時（僅可飲用清水），並攜帶附照片身分證件與健保卡。如需改期請至少提前 48 小時通知，以免產生 EUR 45.00 爽約行政費。",
    },
    lease: {
      topic: "lease",
      lang: "zh-Hant",
      dir: "ltr",
      rawText:
        "【房屋退租與押金返還通知（範例）】依租賃契約第 14 條，請於 2027 年 2 月 15 日前完成書面解約通知與點交，並於現場拍照簽認水電瓦斯錶度數。押金 EUR 1,850.00 將於點交後 14 個日曆天內退還。",
    },
    address: {
      topic: "address",
      lang: "zh-Hant",
      dir: "ltr",
      rawText:
        "【市政府戶籍地址變更通知（範例）】請於 2027 年 1 月 28 日前使用 DigiD 向居住地市政府（Gemeente）申報新地址。逾期申報可能衍生 EUR 45.00 行政罰款；臨櫃辦理請攜帶有效身分證件。",
    },
  },
  ar: {
    tax: {
      topic: "tax",
      lang: "ar",
      dir: "rtl",
      rawText:
        "إشعار ضريبي مؤقت 2026 (نص تجريبي) — تمت إعادة احتساب الضريبة المؤقتة، والمبلغ المستحق هو EUR 412.00. يرجى دفع المبلغ أو تقديم تقدير دخل محدّث عبر MijnBelastingdienst قبل 28 يناير 2027. احتفظ ببيانات DigiD جاهزة.",
    },
    clinic: {
      topic: "clinic",
      lang: "ar",
      dir: "rtl",
      rawText:
        "تأكيد موعد العيادة (نص تجريبي) — موعد الفحص الطبي محدد في 19 يناير 2027 الساعة 08:45. يرجى الصيام لمدة 10 ساعات قبل الوصول (يُسمح بالماء الصافي فقط)، وإحضار بطاقة الهوية وبطاقة التأمين الصحي. لإعادة الجدولة أبلغ العيادة قبل 48 ساعة لتجنب رسوم عدم الحضور قدرها EUR 45.00.",
    },
    lease: {
      topic: "lease",
      lang: "ar",
      dir: "rtl",
      rawText:
        "إنهاء عقد الإيجار واسترداد التأمين (نص تجريبي) — يرجى إرسال إشعار الإخلاء الكتابي وتسليم المفاتيح قبل 15 فبراير 2027، وتصوير قراءات عدادات الغاز والماء والكهرباء معاً. سيتم رد مبلغ التأمين EUR 1,850.00 خلال 14 يوماً بعد الفحص النهائي.",
    },
    address: {
      topic: "address",
      lang: "ar",
      dir: "rtl",
      rawText:
        "تسجيل عنوان السكن في البلدية (نص تجريبي) — يرجى تسجيل عنوان سكنك الجديد لدى البلدية (Gemeente) باستخدام DigiD قبل 28 يناير 2027. في حال التأخير قد تُفرض رسوم إدارية قدرها EUR 45.00. أحضر بطاقة الهوية السارية عند الزيارة.",
    },
  },
};

/** Intentional cross-language demo: real Dutch tax letter for non-Dutch UI users */
export const CROSS_LANG_DUTCH_SAMPLE: DemoScenario = SAMPLE_MATRIX.nl.tax;
