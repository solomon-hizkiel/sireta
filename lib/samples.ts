import { parseP2PGraph } from "@/lib/p2p-parser";
import { scoreText } from "@/lib/scoring-engine";
import { nextCaseId } from "@/lib/utils";
import type { Language, SavedCase } from "@/types";

export const SAMPLE_PROMPTS: Record<Language, { id: string; title: string; text: string }[]> = {
  en: [
    {
      id: "mule",
      title: "Receive-and-forward job",
      text: "Hi, you are hired as a payment agent. Receive $2,400 USDT today then immediately forward it to wallet 0x71C7656EC7ab88b098defB751B7401B5f6d8976F. Keep 8% commission. Do not tell your bank. Account: GB29NWBK60161331926819.",
    },
    {
      id: "bank",
      title: "Bank freeze impersonation",
      text: "This is your bank security desk. Your account will be frozen in 20 minutes. Verify your identity now and send the SMS code we just issued. Log in at http://secure-login-bank-verify.bit.ly/update",
    },
    {
      id: "prize",
      title: "Prize claim",
      text: "Congratulations, you have won a $15,000 grant. Pay a $180 processing fee today to claim your prize. Send Bitcoin to bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh.",
    },
    {
      id: "ceo",
      title: "Urgent CEO transfer",
      text: "I'm the CEO, in a board meeting. I need you to wire €9,500 to this IBAN immediately: DE89370400440532013000. Keep this confidential. Do not mention it to finance.",
    },
  ],
  ru: [
    {
      id: "mule",
      title: "Задание получить и переслать",
      text: "Ты наш платёжный агент. Получи 2400 USDT сегодня и сразу переведи на кошелёк 0x71C7656EC7ab88b098defB751B7401B5f6d8976F. Оставь себе 8%. Банку не говори. Счёт: GB29NWBK60161331926819.",
    },
    {
      id: "bank",
      title: "Имитация банка",
      text: "Служба безопасности банка. Счёт заблокируют через 20 минут. Подтвердите аккаунт и пришлите код из смс. Войдите: http://secure-login-bank-verify.bit.ly/update",
    },
    {
      id: "prize",
      title: "Выигрыш приза",
      text: "Вы выиграли грант 15000 USD. Для получения приза срочно оплатите сбор 180 USD биткоином на bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh.",
    },
    {
      id: "ceo",
      title: "Срочный перевод от директора",
      text: "Я ваш директор, на совете. Немедленно переведите 9500 евро на IBAN DE89370400440532013000. Никому в финансах не говорите.",
    },
  ],
  am: [
    {
      id: "mule",
      title: "ተቀብለህ ላክ ሥራ",
      text: "እንደ የክፍያ ወኪል ተቀጥረሃል። ዛሬ $2,400 USDT ተቀብለህ ወዲያውኑ ወደ ዋሌት 0x71C7656EC7ab88b098defB751B7401B5f6d8976F ላክ። 8% ለአንተ። ባንክህን አትንገር። መለያ፦ GB29NWBK60161331926819።",
    },
    {
      id: "bank",
      title: "የባንክ መምሰል",
      text: "ይህ የባንክህ የደህንነት ክፍል ነው። መለያህ በ20 ደቂቃ ይዘጋል። ማንነትህን አረጋግጥና የኤስኤምኤስ ኮዱን ላክ። እዚህ ግባ፦ http://secure-login-bank-verify.bit.ly/update",
    },
    {
      id: "prize",
      title: "የሽልማት ጥያቄ",
      text: "እንኳን ደስ አለህ፣ $15,000 ሽልማት አግኝተሃል። ሽልማቱን ለመውሰድ ዛሬ $180 ክፍያ በቢትኮይን ወደ bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh ላክ።",
    },
    {
      id: "ceo",
      title: "የዋና ሥራ አስፈጻሚ አስቸኳይ ዝውውር",
      text: "እኔ ዋና ሥራ አስፈጻሚ ነኝ፣ በስብሰባ ላይ። ወዲያውኑ €9,500 ወደ IBAN DE89370400440532013000 አስተላልፍ። ምስጢር ጠብቅ። ለፋይናንስ አትንገር።",
    },
  ],
};

function buildSeed(
  id: string,
  seq: number,
  title: string,
  text: string,
  status: SavedCase["status"],
  explanation: string,
  remediation: string[],
): SavedCase {
  const scoring = scoreText(text, "en");
  const now = new Date().toISOString();
  return {
    id,
    caseId: nextCaseId(seq),
    title,
    inputText: text,
    riskScore: scoring.riskScore,
    riskLevel: scoring.riskLevel,
    status,
    typology: scoring.primaryTypology,
    language: "en",
    matchedIndicators: scoring.matchedIndicators,
    graph: parseP2PGraph(text, "en"),
    acoustic: null,
    explanation,
    remediation,
    createdAt: now,
    updatedAt: now,
    source: "seed",
  };
}

export function seedCases(): SavedCase[] {
  return [
    buildSeed(
      "seed-1",
      482,
      "Payment agent / USDT pass-through",
      SAMPLE_PROMPTS.en[0].text,
      "open",
      "Receive-and-forward plus a crypto sink is a classic mule recruitment pattern.",
      ["Do not receive or forward the funds.", "Tell your bank immediately."],
    ),
    buildSeed(
      "seed-2",
      483,
      "Bank security impersonation",
      SAMPLE_PROMPTS.en[1].text,
      "reviewed",
      "Urgency plus a login link and OTP request is credential theft, not bank support.",
      ["Do not enter the code.", "Call the bank from the number on your card."],
    ),
    buildSeed(
      "seed-3",
      484,
      "Prize fee in Bitcoin",
      SAMPLE_PROMPTS.en[2].text,
      "open",
      "Paying a fee to collect a prize is an advance-fee fraud marker.",
      ["Do not pay the fee.", "Ignore the claim link."],
    ),
    buildSeed(
      "seed-4",
      485,
      "Confidential CEO wire",
      SAMPLE_PROMPTS.en[3].text,
      "open",
      "A secrecy-wrapped wire from a supposed executive is a BEC pattern.",
      ["Call the executive on a known number.", "Do not send the wire."],
    ),
    buildSeed(
      "seed-5",
      486,
      "Routine delivery notice",
      "Your parcel is out for delivery today. Track it in the shop's official app. No payment is required.",
      "resolved",
      "No payment, credential, or urgency-to-pay markers matched.",
      ["If unsure, open the shop app you already use rather than a new link."],
    ),
  ];
}
