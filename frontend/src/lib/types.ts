export interface ResearchStep {
  id: number;
  title: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "failed";
}

export interface SearchSource {
  title: string;
  url: string;
  snippet: string;
  source_type: "sec" | "news" | "wikipedia" | "report" | "general";
  scraped?: boolean;
}

export interface ClaimVerification {
  claim: string;
  supporting_sources: string[];
  conflicting_sources: string[];
  confidence_score: number;
  status: "verified" | "disputed" | "unverified";
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number | undefined;
}

export interface ChartConfig {
  type: "bar" | "line" | "area" | "pie";
  title: string;
  x_axis: string;
  y_axis: string;
  series_name: string;
  data: ChartDataPoint[];
}

export interface ResearchSummary {
  executive_summary: string;
  key_findings: string[];
  trends: string[];
}

export interface NumberFound {
  value: string;
  description: string;
  source_url: string;
}

export interface ResearchRun {
  id: string;
  query: string;
  status: string;
  created_at: string;
  plan?: { step: number; description: string }[];
  queries?: string[];
  sources?: SearchSource[];
  evidence?: ClaimVerification[];
  summary?: ResearchSummary;
  charts?: ChartConfig[];
  images?: { url: string; caption: string }[];
  numbers?: NumberFound[];
  confidence_score: number;
  follow_up_questions?: string[];
}
