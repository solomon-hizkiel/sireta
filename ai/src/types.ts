export type Language = "en" | "ru" | "am";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export type CaseStatus = "open" | "reviewed" | "resolved";

export type RiskCategory =
  | "financial"
  | "credential"
  | "urgency"
  | "impersonation"
  | "reward"
  | "thirdPartyFunds";

export type VerifyState = "verified" | "needs_review" | "high_risk";

export type NodeKind = "sender" | "mule" | "sink" | "intermediary" | "unknown";

export interface MatchedIndicator {
  id: string;
  category: RiskCategory;
  label: string;
  weight: number;
  evidence: string;
}

export interface CategoryScore {
  category: RiskCategory;
  raw: number;
  active: boolean;
  indicators: MatchedIndicator[];
}

export interface AcousticFeatures {
  durationSec: number;
  rmsEnergy: number;
  pitchVarianceHz: number;
  urgencySpike: boolean;
  sampleRate: number;
}

export interface GraphNode {
  id: string;
  label: string;
  kind: NodeKind;
  detail?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface P2PGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ScoringResult {
  riskScore: number;
  riskLevel: RiskLevel;
  adjusted: number;
  contextMultiplier: number;
  activeCategories: RiskCategory[];
  categories: CategoryScore[];
  matchedIndicators: MatchedIndicator[];
  primaryTypology: string;
}

export interface AmlGuardResult {
  refused: boolean;
  code?: "NFR-06";
  reason?: string;
}

export interface VerifyCheck {
  id: "identity" | "recipient" | "link" | "context";
  state: VerifyState;
  title: string;
  summary: string;
  signals: string[];
}

export interface VerifyResult {
  overall: VerifyState;
  checks: VerifyCheck[];
}

export interface AnalysisResult {
  caseId: string;
  title: string;
  language: Language;
  inputText: string;
  scoring: ScoringResult;
  graph: P2PGraph;
  explanation: string;
  explanationSource: "groq" | "template";
  remediation: string[];
  acoustic?: AcousticFeatures | null;
  aml?: AmlGuardResult;
  verify?: VerifyResult;
}

export interface SavedCase {
  id: string;
  caseId: string;
  title: string;
  inputText: string;
  riskScore: number;
  riskLevel: RiskLevel;
  status: CaseStatus;
  typology: string;
  language: Language;
  matchedIndicators: MatchedIndicator[];
  graph: P2PGraph | null;
  acoustic: AcousticFeatures | null;
  explanation: string | null;
  remediation: string[];
  createdAt: string;
  updatedAt: string;
  source: "neon" | "local" | "seed";
}

export interface AnalyzeRequestBody {
  text: string;
  language: Language;
  acoustic?: AcousticFeatures | null;
  title?: string;
}

export interface HealthStatus {
  groq: boolean;
  database: boolean;
}
