import type { Language, RiskCategory, ScoringResult } from "./types";

const CATEGORY_LABEL: Record<Language, Record<RiskCategory, string>> = {
  en: {
    financial: "Financial",
    credential: "Credential",
    urgency: "Urgency",
    impersonation: "Impersonation",
    reward: "Reward / prize",
    thirdPartyFunds: "Third-party funds",
  },
  ru: {
    financial: "Финансовый",
    credential: "Учётные данные",
    urgency: "Срочность",
    impersonation: "Имитация",
    reward: "Приз / награда",
    thirdPartyFunds: "Чужие средства",
  },
  am: {
    financial: "ፋይናንስ",
    credential: "የመግቢያ መረጃ",
    urgency: "አስቸኳይነት",
    impersonation: "መምሰል",
    reward: "ሽልማት",
    thirdPartyFunds: "የሦስተኛ ወገን ገንዘብ",
  },
};

function categoryLabel(language: Language, category: RiskCategory): string {
  return CATEGORY_LABEL[language][category];
}

export function templateExplanation(scoring: ScoringResult, language: Language): string {
  if (scoring.matchedIndicators.length === 0) {
    return {
      en: "No high-weight fraud markers matched. Treat unexpected payment or login requests with ordinary caution and confirm on a channel you already trust.",
      ru: "Сильных маркеров мошенничества не найдено. Неожиданные просьбы заплатить или войти всё равно лучше подтвердить по знакомому каналу.",
      am: "ከባድ የማጭበርበር ምልክቶች አልተገኙም። ያልተጠበቀ የክፍያ ወይም የመግቢያ ጥያቄን በሚያውቁት መንገድ ያረጋግጡ።",
    }[language];
  }

  const cats = scoring.activeCategories.map((c) => categoryLabel(language, c)).join(", ");
  const top = scoring.matchedIndicators.slice(0, 3).map((i) => i.label).join("; ");

  return {
    en: `This looks like ${scoring.primaryTypology.toLowerCase()}. Active categories: ${cats}. The strongest matches are: ${top}. Combined patterns raise the score (multiplier ${scoring.contextMultiplier.toFixed(2)}). Do not send money, codes, or account access until you confirm on a channel you already use.`,
    ru: `Похоже на «${scoring.primaryTypology}». Активные категории: ${cats}. Главные совпадения: ${top}. Сочетание схем повышает оценку (множитель ${scoring.contextMultiplier.toFixed(2)}). Не переводите деньги, коды и доступ, пока не подтвердите по уже знакомому каналу.`,
    am: `ይህ እንደ «${scoring.primaryTypology}» ይመስላል። የተነቃቁ ምድቦች፦ ${cats}። ዋናዎቹ ምልክቶች፦ ${top}። የተደባለቁ ሥርዓቶች ነጥቡን ያነሳሉ (ማባዣ ${scoring.contextMultiplier.toFixed(2)})። በሚጠቀሙት መንገድ እስኪያረጋግጡ ድረስ ገንዘብ፣ ኮድ ወይም መዳረሻ አይስጡ።`,
  }[language];
}

export function templateRemediation(scoring: ScoringResult, language: Language): string[] {
  const base = {
    en: [
      "Pause. Do not send money, codes, or documents from this thread.",
      "Contact the claimed organization using a number or app you already have — not from the message.",
      "If funds were requested through your account, tell your bank it may be a mule/pass-through attempt.",
      "Keep the original message. You can share the Risk Passport with a trusted person.",
    ],
    ru: [
      "Пауза. Не отправляйте деньги, коды и документы из этой переписки.",
      "Свяжитесь с заявленной организацией по номеру или в приложении, которое у вас уже есть — не из письма.",
      "Если просят принять деньги на ваш счёт — сразу сообщите банку о возможном транзитном сценарии.",
      "Сохраните исходное сообщение. Риск-паспорт можно показать доверенному человеку.",
    ],
    am: [
      "ቆሙ። ከዚህ ውይይት ገንዘብ፣ ኮድ ወይም ሰነድ አይላኩ።",
      "ከመልእክቱ ሳይሆን ከዚህ ቀደም ከሚጠቀሙት ቁጥር ወይም መተግበሪያ ያግኙ።",
      "በመለያዎ ገንዘብ እንዲቀበሉ ከተጠየቁ ባንክዎን የሙል/ማስተላለፊያ ሙከራ ሊሆን እንደሚችል ይንገሩ።",
      "የመጀመሪያውን መልእክት ያስቀምጡ። የአደጋ ፓስፖርቱን ለሚታመን ሰው ማሳየት ይችላሉ።",
    ],
  }[language];

  if (scoring.activeCategories.includes("credential")) {
    base.unshift(
      {
        en: "Do not enter a password, OTP, or recovery phrase from this prompt.",
        ru: "Не вводите пароль, OTP и фразу восстановления по этой просьбе.",
        am: "ከዚህ ጥያቄ የይለፍ ቃል፣ OTP ወይም የመልሶ ማግኛ ሐረግ አይግቡ።",
      }[language],
    );
  }
  return base.slice(0, 5);
}
