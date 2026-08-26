import { riskFromScore } from "@/lib/utils";
import type {
  CategoryScore,
  Language,
  MatchedIndicator,
  RiskCategory,
  ScoringResult,
} from "@/types";

interface Rule {
  id: string;
  category: RiskCategory;
  weight: number;
  pattern: RegExp;
  labels: Record<Language, string>;
}

const RULES: Rule[] = [
  {
    id: "fin-send-now",
    category: "financial",
    weight: 18,
    pattern:
      /\b(send|wire|transfer|deposit|pay)\b.{0,40}\b(money|funds|bitcoin|crypto|usdt|eth|btc|cash)\b/i,
    labels: {
      en: "Request to send or transfer funds",
      ru: "Просьба отправить или перевести средства",
      am: "ገንዘብ እንዲላክ ወይም እንዲተላለፍ የቀረበ ጥያቄ",
    },
  },
  {
    id: "fin-account",
    category: "financial",
    weight: 16,
    pattern:
      /\b(iban|swift|routing|sort code|account (?:number|no\.?)|wallet|seed phrase|private key)\b/i,
    labels: {
      en: "Payment account, IBAN, or wallet details",
      ru: "Реквизиты счёта, IBAN или кошелька",
      am: "የመክፈያ መለያ፣ IBAN ወይም ዋሌት ዝርዝር",
    },
  },
  {
    id: "fin-crypto",
    category: "financial",
    weight: 17,
    pattern:
      /\b(usdt|tether|bitcoin|btc|ethereum|eth|tron|trc-?20|erc-?20|binance|metamask)\b/i,
    labels: {
      en: "Cryptocurrency payment channel",
      ru: "Криптовалютный канал оплаты",
      am: "በክሪፕቶ ምንዛሬ የመክፈያ መንገድ",
    },
  },
  {
    id: "fin-amount",
    category: "financial",
    weight: 10,
    pattern:
      /(?:\$|€|£|₽|usd|eur|gbp|etb|brl)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:usd|eur|gbp|etb| rub(?:les)?|dollars?)\b/i,
    labels: {
      en: "Explicit money amount",
      ru: "Указана конкретная сумма",
      am: "በግልጽ የተጠቀሰ የገንዘብ መጠን",
    },
  },
  {
    id: "fin-ru",
    category: "financial",
    weight: 16,
    pattern: /\b(перевод|переведи|отправь|реквизит|счёт|кошел[её]к|криптовалют)/i,
    labels: {
      en: "Transfer or wallet language (RU)",
      ru: "Язык перевода или кошелька",
      am: "የዝውውር ወይም ዋሌት ቋንቋ (RU)",
    },
  },
  {
    id: "fin-am",
    category: "financial",
    weight: 16,
    pattern: /ገንዘብ|ክፍያ|ወደ\s*መለያ|ዋሌት|ቢትኮይን|አስተላልፍ/,
    labels: {
      en: "Payment language (AM)",
      ru: "Платёжная лексика (AM)",
      am: "የክፍያ ቋንቋ",
    },
  },
  {
    id: "cred-password",
    category: "credential",
    weight: 22,
    pattern:
      /\b(password|passcode|pin|otp|one[- ]time (?:code|password)|2fa|verification code|seed phrase|recovery (?:key|phrase))\b/i,
    labels: {
      en: "Request for passwords, OTP, or recovery secrets",
      ru: "Запрос пароля, OTP или фразы восстановления",
      am: "የይለፍ ቃል፣ OTP ወይም የመልሶ ማግኛ ሚስጥር ጥያቄ",
    },
  },
  {
    id: "cred-login",
    category: "credential",
    weight: 16,
    pattern:
      /\b(log ?in|sign in|verify your (?:account|identity)|confirm your (?:details|identity)|update your (?:kyc|profile))\b/i,
    labels: {
      en: "Login or account-verification pressure",
      ru: "Давление войти или подтвердить аккаунт",
      am: "መግቢያ ወይም መለያ ማረጋገጫ ግፊት",
    },
  },
  {
    id: "cred-ru",
    category: "credential",
    weight: 18,
    pattern: /\b(пароль|код из смс|одноразов|подтвердите аккаунт|войдите в)\b/i,
    labels: {
      en: "Credential harvest language (RU)",
      ru: "Сбор учётных данных",
      am: "የመግቢያ መረጃ መሰብሰቢያ ቋንቋ (RU)",
    },
  },
  {
    id: "urg-now",
    category: "urgency",
    weight: 14,
    pattern:
      /\b(immediately|urgent|asap|right now|within (?:an? |\d+ )?(?:hour|minute)s?|act now|do not delay|today only)\b/i,
    labels: {
      en: "Time pressure to act immediately",
      ru: "Давление действовать немедленно",
      am: "ወዲያውኑ እንድትሠራ የጊዜ ጫና",
    },
  },
  {
    id: "urg-threat",
    category: "urgency",
    weight: 16,
    pattern:
      /\b(account (?:will be )?(?:closed|frozen|suspended)|legal action|arrest|warrant|last (?:chance|warning))\b/i,
    labels: {
      en: "Threat of account freeze, legal action, or arrest",
      ru: "Угроза блокировки, суда или ареста",
      am: "መለያ መዘጋት፣ ሕጋዊ እርምጃ ወይም እስራት ስጋት",
    },
  },
  {
    id: "urg-secret",
    category: "urgency",
    weight: 12,
    pattern:
      /\b(do not tell|keep this (?:secret|confidential)|don'?t (?:talk|mention)|between us|delete this (?:message|chat))\b/i,
    labels: {
      en: "Secrecy instruction",
      ru: "Требование сохранить секрет",
      am: "ምስጢር እንዲጠበቅ የቀረበ መመሪያ",
    },
  },
  {
    id: "urg-ru",
    category: "urgency",
    weight: 14,
    pattern: /\b(срочно|немедленно|сегодня|иначе заблокир|последн(ий|ее) (шанс|предупрежден))\b/i,
    labels: {
      en: "Urgency language (RU)",
      ru: "Язык срочности",
      am: "የአስቸኳይነት ቋንቋ (RU)",
    },
  },
  {
    id: "urg-am",
    category: "urgency",
    weight: 14,
    pattern: /አስቸኳይ|ወዲያውኑ|አሁኑኑ|ዛሬ ብቻ|አትዘግይ/,
    labels: {
      en: "Urgency language (AM)",
      ru: "Язык срочности (AM)",
      am: "የአስቸኳይነት ቋንቋ",
    },
  },
  {
    id: "imp-authority",
    category: "impersonation",
    weight: 18,
    pattern:
      /\b(this is (?:your )?(?:bank|tax|irs|police|microsoft|apple|google|support|ceo|manager)|i(?:['’]m| am) (?:calling|writing) from)\b/i,
    labels: {
      en: "Impersonation of a trusted authority",
      ru: "Выдача себя за доверенный орган",
      am: "የታመነ ባለሥልጣን መምሰል",
    },
  },
  {
    id: "imp-org",
    category: "impersonation",
    weight: 14,
    pattern:
      /\b(federal (?:tax|reserve)|department of|ministry of|central bank|rosfinmonitoring|финмониторинг)\b/i,
    labels: {
      en: "Official-institution name-drop",
      ru: "Упоминание официального ведомства",
      am: "የመንግሥት ተቋም ስም መጥቀስ",
    },
  },
  {
    id: "imp-ru",
    category: "impersonation",
    weight: 16,
    pattern: /\b(служба безопасности|сотрудник банка|налогов|полици|прокуратур|я ваш (начальник|директор))\b/i,
    labels: {
      en: "Authority impersonation (RU)",
      ru: "Выдача себя за сотрудника органа",
      am: "የባለሥልጣን መምሰል (RU)",
    },
  },
  {
    id: "rew-prize",
    category: "reward",
    weight: 16,
    pattern:
      /\b(you(?:['’]ve| have)? won|lottery|jackpot|claim your (?:prize|reward)|inheritance|grant approved|selected (?:winner|recipient))\b/i,
    labels: {
      en: "Prize, lottery, or inheritance lure",
      ru: "Приманка приза, лотереи или наследства",
      am: "ሽልማት፣ ሎተሪ ወይም ውርስ ማታለያ",
    },
  },
  {
    id: "rew-job",
    category: "reward",
    weight: 12,
    pattern:
      /\b(easy money|work from (?:home|phone)|task(?:s)? for (?:pay|commission)|you keep \d+%|guaranteed (?:income|profit))\b/i,
    labels: {
      en: "Easy-money or paid-task lure",
      ru: "Приманка лёгких денег или заданий",
      am: "ቀላል ገንዘብ ወይም የሚከፈል ተግባር ማታለያ",
    },
  },
  {
    id: "rew-ru",
    category: "reward",
    weight: 14,
    pattern: /\b(вы выиграли|лотере[яи]|наследств|приз|грант одобрен)\b/i,
    labels: {
      en: "Prize lure (RU)",
      ru: "Приманка выигрыша",
      am: "የሽልማት ማታለያ (RU)",
    },
  },
  {
    id: "mule-pass",
    category: "thirdPartyFunds",
    weight: 24,
    pattern:
      /\b(receive.{0,90}(?:forward|send|transfer)|(?:forward|send).{0,30}(?:it|them|the (?:money|funds|usdt|btc))|keep (?:a |\d+%\s?)?(?:cut|commission|percentage)|cash ?out (?:for me|the funds)|money mule|pass[- ]through)\b/i,
    labels: {
      en: "Receive-and-forward / pass-through instruction",
      ru: "Инструкция получить и переслать средства",
      am: "ተቀብለህ አስተላልፍ የሚል መመሪያ",
    },
  },
  {
    id: "mule-agent",
    category: "thirdPartyFunds",
    weight: 18,
    pattern:
      /\b(payment agent|hired as (?:an? )?(?:agent|processor)|you will (?:be )?(?:an? )?(?:agent|processor|payment handler)|use your (?:account|card) to (?:receive|accept)|third[- ]party (?:funds|payment))\b/i,
    labels: {
      en: "Using the recipient as a payment agent",
      ru: "Использование получателя как платёжного агента",
      am: "ተቀባዩን እንደ የክፍያ ወኪል መጠቀም",
    },
  },
  {
    id: "mule-ru",
    category: "thirdPartyFunds",
    weight: 20,
    pattern: /\b(получи.{0,20}(перевед|отправь)|оставь себе процент|через тво(й|ю) сч[её]т|дроп|курьер денег)\b/i,
    labels: {
      en: "Pass-through language (RU)",
      ru: "Язык транзитного перевода",
      am: "የማስተላለፊያ ቋንቋ (RU)",
    },
  },
  {
    id: "mule-am",
    category: "thirdPartyFunds",
    weight: 20,
    pattern: /ተቀብለህ.{0,20}ላክ|ከመቶውን አስቀምጥ|በመለያህ በኩል|የገንዘብ ወኪል/,
    labels: {
      en: "Pass-through language (AM)",
      ru: "Язык транзитного перевода (AM)",
      am: "የማስተላለፊያ ቋንቋ",
    },
  },
];

const TYPOLOGY: Record<RiskCategory, Record<Language, string>> = {
  financial: {
    en: "Unauthorized payment request",
    ru: "Несанкционированный платёжный запрос",
    am: "ያልተፈቀደ የክፍያ ጥያቄ",
  },
  credential: {
    en: "Credential harvesting",
    ru: "Сбор учётных данных",
    am: "የመግቢያ መረጃ መሰብሰብ",
  },
  urgency: {
    en: "Urgency manipulation",
    ru: "Манипуляция срочностью",
    am: "በአስቸኳይነት መጭበርበር",
  },
  impersonation: {
    en: "Authority impersonation",
    ru: "Выдача себя за должностное лицо",
    am: "የባለሥልጣን መምሰል",
  },
  reward: {
    en: "Prize / advance-fee lure",
    ru: "Приманка приза / предоплаты",
    am: "የሽልማት / ቅድመ-ክፍያ ማታለያ",
  },
  thirdPartyFunds: {
    en: "Money-mule pass-through",
    ru: "Транзит средств через дропа",
    am: "በሦስተኛ ወገን በኩል የገንዘብ ማስተላለፍ",
  },
};

const CATEGORY_ORDER: RiskCategory[] = [
  "thirdPartyFunds",
  "credential",
  "impersonation",
  "financial",
  "reward",
  "urgency",
];

function evidenceSnippet(text: string, match: RegExpMatchArray): string {
  const start = Math.max(0, (match.index ?? 0) - 24);
  const end = Math.min(text.length, (match.index ?? 0) + match[0].length + 24);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

export function scoreText(text: string, language: Language = "en"): ScoringResult {
  const indicators: MatchedIndicator[] = [];
  const seen = new Set<string>();

  for (const rule of RULES) {
    const match = text.match(rule.pattern);
    if (!match || seen.has(rule.id)) continue;
    seen.add(rule.id);
    indicators.push({
      id: rule.id,
      category: rule.category,
      label: rule.labels[language],
      weight: rule.weight,
      evidence: evidenceSnippet(text, match),
    });
  }

  const categories: CategoryScore[] = CATEGORY_ORDER.map((category) => {
    const catIndicators = indicators.filter((item) => item.category === category);
    const raw = catIndicators.reduce((sum, item) => sum + item.weight, 0);
    return {
      category,
      raw,
      active: raw > 0,
      indicators: catIndicators,
    };
  });

  const activeCategories = categories.filter((c) => c.active).map((c) => c.category);
  const rawSum = categories.reduce((sum, c) => sum + c.raw, 0);
  const contextMultiplier = Math.min(1.6, 1 + 0.15 * Math.max(0, activeCategories.length - 1));
  const adjusted = rawSum * contextMultiplier;
  const riskScore = Math.round(100 * (1 - Math.exp(-adjusted / 60)));
  const primary = [...categories].sort((a, b) => b.raw - a.raw)[0];
  const primaryTypology =
    primary && primary.raw > 0
      ? TYPOLOGY[primary.category][language]
      : language === "ru"
        ? "Нет явной типологии"
        : language === "am"
          ? "ግልጽ የወንጀል ዓይነት የለም"
          : "No clear typology";

  return {
    riskScore,
    riskLevel: riskFromScore(riskScore),
    adjusted,
    contextMultiplier,
    activeCategories,
    categories,
    matchedIndicators: indicators.sort((a, b) => b.weight - a.weight),
    primaryTypology,
  };
}

export { TYPOLOGY };
