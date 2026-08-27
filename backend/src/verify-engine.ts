import type { Language, ScoringResult, VerifyCheck, VerifyResult, VerifyState } from "@sireta/ai/types";

const LOOKALIKE = /rn|vv|l0|0o|paypal|appleid|micros0ft|sberbank-|gosuslugi-/i;
const SHORTENER = /bit\.ly|t\.ly|tinyurl|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rebrand\.ly/i;
const IP_HOST = /^https?:\/\/(?:\d{1,3}\.){3}\d{1,3}/i;
const CRYPTO = /\b(?:0x[a-fA-F0-9]{40}|T[A-Za-z1-9]{33}|bc1[a-z0-9]{25,59})\b/;
const IBAN = /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/;
const AUTHORITY =
  /\b(this is (?:your )?(?:bank|tax|irs|police)|i(?:['’]m| am) (?:the )?(?:ceo|director|manager)|microsoft|apple support|google support|финмониторинг|сотрудник банка)\b/i;
const URGENCY = /urgent|immediately|asap|secret|do not tell|срочно|немедленно|አስቸኳይ|ወዲያውኑ/i;

function worst(states: VerifyState[]): VerifyState {
  if (states.includes("high_risk")) return "high_risk";
  if (states.includes("needs_review")) return "needs_review";
  return "verified";
}

function identityCheck(value: string, language: Language): VerifyCheck {
  const signals: string[] = [];
  let state: VerifyState = "verified";
  if (!value.trim()) {
    state = "needs_review";
    signals.push(language === "ru" ? "Отправитель не указан" : language === "am" ? "ላኪ አልተጠቀሰም" : "Sender not provided");
  }
  if (AUTHORITY.test(value)) {
    state = "high_risk";
    signals.push(
      language === "ru"
        ? "Заявлена организация или должность — требуется независимая проверка"
        : language === "am"
          ? "ተቋም ወይም ሹመት ተጠቅሷል — ነጻ ማረጋገጫ ያስፈልጋል"
          : "Claimed authority — confirm via a known official channel",
    );
  }
  return {
    id: "identity",
    state,
    title: language === "ru" ? "Личность" : language === "am" ? "ማንነት" : "Identity",
    summary:
      state === "high_risk"
        ? language === "ru"
          ? "Похоже на выдачу себя за орган или бренд."
          : language === "am"
            ? "እንደ ባለሥልጣን ወይም ብራንድ መምሰል ይመስላል።"
            : "Looks like authority or brand impersonation."
        : state === "needs_review"
          ? language === "ru"
            ? "Недостаточно данных, чтобы подтвердить личность."
            : language === "am"
              ? "ማንነትን ለማረጋገጥ በቂ መረጃ የለም።"
              : "Not enough information to confirm identity."
          : language === "ru"
            ? "Явных признаков имитации нет."
            : language === "am"
              ? "ግልጽ የመምሰል ምልክት የለም።"
              : "No obvious impersonation markers.",
    signals,
  };
}

function recipientCheck(value: string, language: Language): VerifyCheck {
  const signals: string[] = [];
  let state: VerifyState = "verified";
  if (!value.trim()) {
    state = "needs_review";
    signals.push(language === "ru" ? "Получатель не указан" : language === "am" ? "ተቀባይ አልተጠቀሰም" : "Recipient not provided");
  }
  if (CRYPTO.test(value) || /usdt|tron|binance|metamask/i.test(value)) {
    state = "high_risk";
    signals.push(
      language === "ru" ? "Крипто-адрес или биржа как получатель" : language === "am" ? "ክሪፕቶ አድራሻ ወይም ልውውጥ እንደ ተቀባይ" : "Crypto address or exchange as recipient",
    );
  }
  if (IBAN.test(value) || /account|iban|swift|счёт/i.test(value)) {
    state = worst([state, "needs_review"]);
    signals.push(
      language === "ru" ? "Банковские реквизиты — сверьте по другому каналу" : language === "am" ? "የባንክ ዝርዝር — በሌላ መንገድ ያረጋግጡ" : "Bank details — confirm on a second channel",
    );
  }
  return {
    id: "recipient",
    state,
    title: language === "ru" ? "Получатель" : language === "am" ? "ተቀባይ" : "Payment recipient",
    summary:
      state === "high_risk"
        ? language === "ru"
          ? "Получатель выглядит как крипто-сток."
          : language === "am"
            ? "ተቀባዩ እንደ ክሪፕቶ መድረሻ ይመስላል።"
            : "Recipient looks like a crypto sink."
        : state === "needs_review"
          ? language === "ru"
            ? "Реквизиты нужно сверить отдельно."
            : language === "am"
              ? "ዝርዝሩን በተናጠል ማረጋገጥ አለበት።"
              : "Details need a second-channel check."
          : language === "ru"
            ? "Явных высокорисковых реквизитов нет."
            : language === "am"
              ? "ግልጽ ከፍተኛ-አደጋ ዝርዝር የለም።"
              : "No obvious high-risk payout details.",
    signals,
  };
}

function linkCheck(value: string, language: Language): VerifyCheck {
  const signals: string[] = [];
  let state: VerifyState = "verified";
  const raw = value.trim();
  if (!raw) {
    return {
      id: "link",
      state: "verified",
      title: language === "ru" ? "Ссылка" : language === "am" ? "ሊንክ" : "Link",
      summary: language === "ru" ? "Ссылка не приложена." : language === "am" ? "ሊንክ አልተሰጠም።" : "No link supplied.",
      signals,
    };
  }
  if (IP_HOST.test(raw)) {
    state = "high_risk";
    signals.push(language === "ru" ? "Хост — IP-адрес" : language === "am" ? "አስተናጋጁ IP አድራሻ ነው" : "Host is a raw IP address");
  }
  if (SHORTENER.test(raw)) {
    state = worst([state, "needs_review"]);
    signals.push(language === "ru" ? "Сокращатель ссылок" : language === "am" ? "አሳጣሪ ሊንክ" : "URL shortener");
  }
  if (LOOKALIKE.test(raw) || /https?:\/\/[^/]*-?(secure|login|verify|update)/i.test(raw)) {
    state = "high_risk";
    signals.push(language === "ru" ? "Похоже на имитацию домена" : language === "am" ? "የዶሜይን መምሰል ይመስላል" : "Possible lookalike domain");
  }
  return {
    id: "link",
    state,
    title: language === "ru" ? "Ссылка" : language === "am" ? "ሊንክ" : "Link",
    summary:
      state === "high_risk"
        ? language === "ru"
          ? "Ссылка выглядит поддельной — не открывайте."
          : language === "am"
            ? "ሊንኩ የተጭበረበረ ይመስላል — አይክፈቱ።"
            : "Link looks deceptive — do not open it."
        : state === "needs_review"
          ? language === "ru"
            ? "Ссылку стоит раскрыть другим способом, не кликая."
            : language === "am"
              ? "ሊንኩን ሳይጫኑ በሌላ መንገድ ይፈትሹ።"
              : "Expand the link some other way — do not click."
          : language === "ru"
            ? "Очевидных признаков подделки нет."
            : language === "am"
              ? "ግልጽ የማጭበርበር ምልክት የለም።"
              : "No obvious deception markers.",
    signals,
  };
}

function contextCheck(value: string, language: Language): VerifyCheck {
  const signals: string[] = [];
  let state: VerifyState = "verified";
  if (URGENCY.test(value)) {
    state = "needs_review";
    signals.push(language === "ru" ? "Срочность или секретность" : language === "am" ? "አስቸኳይነት ወይም ምስጢራዊነት" : "Urgency or secrecy language");
  }
  if (/receive.{0,90}(forward|send)|mule|дроп|ተቀብለህ|payment agent/i.test(value)) {
    state = "high_risk";
    signals.push(language === "ru" ? "Схема транзита средств" : language === "am" ? "የገንዘብ ማስተላለፊያ ሥርዓት" : "Pass-through funds pattern");
  }
  return {
    id: "context",
    state,
    title: language === "ru" ? "Контекст" : language === "am" ? "አውድ" : "Context",
    summary:
      state === "high_risk"
        ? language === "ru"
          ? "Контекст указывает на транзит чужих денег."
          : language === "am"
            ? "አውዱ የሌላ ሰው ገንዘብ ማስተላለፍን ያሳያል።"
            : "Context points to third-party fund movement."
        : state === "needs_review"
          ? language === "ru"
            ? "Давление по времени — пауза перед действием."
            : language === "am"
              ? "የጊዜ ጫና — ከመሥራትዎ በፊት ቆሙ።"
              : "Time pressure — pause before acting."
          : language === "ru"
            ? "Контекст не усиливает риск."
            : language === "am"
              ? "አውዱ አደጋውን አያጎላም።"
              : "Context does not raise extra risk.",
    signals,
  };
}

export function runVerify(input: {
  identity: string;
  recipient: string;
  link: string;
  context: string;
  language: Language;
}): VerifyResult {
  const checks = [
    identityCheck(input.identity, input.language),
    recipientCheck(input.recipient, input.language),
    linkCheck(input.link, input.language),
    contextCheck(input.context, input.language),
  ];
  return { overall: worst(checks.map((c) => c.state)), checks };
}

export function verifyFromAnalysis(text: string, language: Language, scoring?: ScoringResult): VerifyResult {
  const url = text.match(/https?:\/\/[^\s)]+/i)?.[0] ?? "";
  const recipient =
    text.match(/\b(?:0x[a-fA-F0-9]{40}|T[A-Za-z1-9]{33}|[A-Z]{2}\d{2}[A-Z0-9]{10,30})\b/)?.[0] ??
    text.match(/\b(?:account|wallet|iban|счёт)[:\s#]*([A-Z0-9-]{6,})\b/i)?.[0] ??
    "";
  const identity = text.slice(0, 280);
  const result = runVerify({ identity, recipient, link: url, context: text, language });
  if (scoring && scoring.riskLevel === "critical") {
    return { ...result, overall: "high_risk" };
  }
  return result;
}
