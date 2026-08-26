import type { GraphEdge, GraphNode, Language, P2PGraph } from "@/types";

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}/g;
const IBAN = /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/g;
const BTC = /\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b|\bbc1[a-z0-9]{25,59}\b/g;
const ETH = /\b0x[a-fA-F0-9]{40}\b/g;
const TRON = /\bT[A-Za-z1-9]{33}\b/g;
const ACCOUNT = /\b(?:acct|account|wallet|счёт|счет)[:\s#№-]*([A-Z0-9-]{6,24})\b/gi;
const AMOUNT =
  /(?:\$|€|£|₽)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:usd|eur|gbp|etb|usdt|btc)\b/gi;
const URL_RE = /https?:\/\/[^\s)]+/gi;

function unique(values: string[]): string[] {
  return [...new Set(values.map((v) => v.trim()).filter(Boolean))];
}

function first(values: string[], fallback: string): string {
  return values[0] ?? fallback;
}

function node(id: string, label: string, kind: GraphNode["kind"], detail?: string): GraphNode {
  return { id, label, kind, detail };
}

function edge(source: string, target: string, label?: string): GraphEdge {
  return { id: `${source}->${target}`, source, target, label };
}

export function parseP2PGraph(text: string, language: Language = "en"): P2PGraph {
  const emails = unique(text.match(EMAIL) ?? []);
  const phones = unique((text.match(PHONE) ?? []).filter((p) => p.replace(/\D/g, "").length >= 8));
  const ibans = unique(text.match(IBAN) ?? []);
  const crypto = unique([...(text.match(BTC) ?? []), ...(text.match(ETH) ?? []), ...(text.match(TRON) ?? [])]);
  const accounts = unique([...(text.matchAll(ACCOUNT) ?? [])].map((m) => m[1] ?? m[0]));
  const amounts = unique(text.match(AMOUNT) ?? []);
  const urls = unique(text.match(URL_RE) ?? []);

  const labels = {
    sender: { en: "Sender", ru: "Отправитель", am: "ላኪ" }[language],
    mule: { en: "Mule account", ru: "Счёт дропа", am: "የሙል መለያ" }[language],
    sink: { en: "Offshore crypto/bank sink", ru: "Офшорный крипто/банк-сток", am: "የውጭ ክሪፕቶ/ባንክ መድረሻ" }[language],
    you: { en: "You (intended mule)", ru: "Вы (предполагаемый дроп)", am: "እርስዎ (የታሰበ ሙል)" }[language],
  };

  const senderDetail = first([...emails, ...phones], labels.sender);
  const muleDetail = first([...accounts, ...ibans], labels.you);
  const sinkDetail = first([...crypto, ...urls, ...ibans.slice(1)], labels.sink);
  const flow = first(amounts, language === "ru" ? "перевод" : language === "am" ? "ዝውውር" : "transfer");

  const nodes: GraphNode[] = [
    node("sender", labels.sender, "sender", senderDetail),
    node("mule", labels.mule, "mule", muleDetail),
    node("sink", labels.sink, "sink", sinkDetail),
  ];

  const edges: GraphEdge[] = [
    edge("sender", "mule", flow),
    edge("mule", "sink", language === "ru" ? "пересылка" : language === "am" ? "ማስተላለፍ" : "pass-through"),
  ];

  if (urls.length && !crypto.length) {
    let host = urls[0];
    try {
      host = new URL(urls[0]).hostname;
    } catch {
      host = urls[0].replace(/^https?:\/\//, "").split("/")[0] ?? urls[0];
    }
    nodes.push(node("link", host, "intermediary", urls[0]));
    edges.push(edge("sender", "link", language === "en" ? "lure link" : language === "ru" ? "ссылка-приманка" : "የማታለያ ሊንክ"));
  }

  return { nodes, edges };
}
