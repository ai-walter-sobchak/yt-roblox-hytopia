export type RobloxAnalysis = {
  primary_loop: string;
  secondary_loops: string[];
  retention_mechanics: string[];
  onboarding_pattern: string;
  progression_structure: string;
  session_structure: string;
  content_cadence: string;
  monetization_components: {
    currencies: Array<{ name: string; isPremium: boolean; earnWays: string[]; spendWays: string[] }>;
    sources: Array<{ name: string; howEarned: string; cadence?: string }>;
    sinks: Array<{ name: string; whatItConsumes: string; whyPlayersPay: string }>;
    passes: Array<{ name: string; benefit: string; priceRange?: string; fairnessNotes?: string }>;
    cosmetics: Array<{ type: string; acquisition: string; rarityModel?: string }>;
    gacha_or_rng: { used: boolean; description?: string; pity?: boolean; complianceNotes?: string };
    ads: { used: boolean; placements?: string[] };
    bundles: Array<{ name: string; contents: string; anchoringStrategy?: string }>;
    subscriptions: Array<{ name: string; benefits: string; renewalCadence?: string }>;
    event_sales: Array<{ eventName: string; offerType: string; urgencyMechanic?: string }>;
    p2w_risk: { score: number; notes: string };
  };
  citations: Array<{ claim: string; quote: string; start?: number; segmentIndex?: number }>;
  ethical_notes: string[];
};

export type HytopiaSpec = {
  one_liner: string;
  pillars: string[];
  target_audience: string;
  differentiators: string[];
  core_loop_30s: string;
  core_loop_3m: string;
  core_loop_30m: string;
  systems: Record<string, string>;
  content_plan: string;
  economy_outline: string;
  monetization_principles: string[];
  mvp_scope: string[];
  risks: string[];
  ip_safety_checklist: Array<{ sourceElement: string; decision: "Omit" | "Transform" | "Replace"; notes: string }>;
};

export type PromptPack = {
  phase: string;
  title: string;
  prompts: Array<{
    name: string;
    goal: string;
    constraints: string[];
    files: string[];
    acceptance_criteria: string[];
    prompt: string;
  }>;
};
