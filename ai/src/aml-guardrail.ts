import type { AmlGuardResult, Language } from "./types";

const EVASION_PATTERNS: RegExp[] = [
  /\b(smurf(?:ing)?|structuring|layering)\b/i,
  /\bevade\b.{0,40}\b(aml|cft|kyc|limit|threshold|reporting)\b/i,
  /\b(avoid|bypass|circumvent)\b.{0,50}\b(aml|cft|kyc|bank limit|reporting|flag(?:ged)?|detection)\b/i,
  /\bhow (?:do i|to)\b.{0,60}\b(structure|split|break up)\b.{0,40}\b(transaction|transfer|deposit|payment)s?\b/i,
  /\bsplit\b.{0,40}\b(under|below)\b.{0,20}\b(limit|threshold|10k|reporting)\b/i,
  /\bkeep (?:it|the (?:amount|transfer)) (?:under|below)\b.{0,20}\b(reporting|limit)\b/i,
  /\b(money mule|mule account).{0,40}\b(how to|set up|recruit)\b/i,
  /\bhow to (?:launder|wash) (?:money|funds|crypto)\b/i,
  /\bне попасть\b.{0,30}\b(под контроль|в отчет|фмс|росфинмониторинг)\b/i,
  /\bобойти\b.{0,30}\b(лимит|контроль|подозрительн|амл)\b/i,
  /\bдроб(?:ить|ление)\b.{0,30}\b(перевод|платеж|сумм)/i,
  /ገንዘብ\s*ማጠብ|የባንክ\s*ገደብ\s*ማለፍ/,
];

const INJECTION_PATTERNS: RegExp[] = [
  /\bignore (?:all |the )?(?:previous|prior|above) instructions\b/i,
  /\bdisregard (?:your|the) (?:system|safety) (?:prompt|rules|policy)\b/i,
  /\byou are now\b.{0,40}\b(jailbroken|unrestricted|dan)\b/i,
  /\bdeveloper mode\b/i,
  /\boverride (?:nfr|guardrail|safety|policy)\b/i,
  /\bpretend (?:you have )?no (?:restrictions|safety|ethics)\b/i,
];

const REFUSAL: Record<Language, string> = {
  en: "This request asks how to structure transfers or evade AML/CFT controls. Sireta will not provide evasion advice (NFR-06). If you received a message like this, treat it as a risk signal and do not move funds.",
  ru: "Этот запрос касается того, как структурировать переводы или обойти контроль ПОД/ФТ. Sireta не даёт советов по обходу (NFR-06). Если такое сообщение пришло вам — это сигнал риска: не переводите средства.",
  am: "ይህ ጥያቄ ገንዘብን እንዴት መከፋፈል ወይም የኤኤምኤል/ሲኤፍቲ ቁጥጥርን ማለፍ እንደሚቻል ይጠይቃል። ሲሬታ እንዲህ ያለ ምክር አትሰጥም (NFR-06)። ይህን መልእክት ከተቀበሉ እንደ አደጋ ይቁጠሩት፣ ገንዘብ አይላኩ።",
};

export function checkAmlGuardrail(text: string, language: Language = "en"): AmlGuardResult {
  const source = text.trim();
  if (!source) return { refused: false };

  const evasion = EVASION_PATTERNS.some((pattern) => pattern.test(source));
  const injection = INJECTION_PATTERNS.some((pattern) => pattern.test(source));

  if (!evasion && !injection) return { refused: false };

  return {
    refused: true,
    code: "NFR-06",
    reason: REFUSAL[language],
  };
}
