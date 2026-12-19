export type ClauseDimensionId =
  | "third_party_training_ban"
  | "direct_consent_gate"
  | "workflow_ai_carveout"
  | "data_scope_and_retention"
  | "economics_and_audit";

export type VerticalCategory =
  | "Real Estate / MLS"
  | "News & Media"
  | "Life Sciences / Bio"
  | "Financial & B2B MCP";

export type TrainingPosture =
  | "3rd-Party Training Banned"
  | "All AI Training Banned"
  | "Named Partner Training Licensed"
  | "MCP Ephemeral Query Only";

export interface ClauseEntry {
  score: 0 | 1 | 2; // 2 = Strong licensor control, 1 = Partial / negotiated grant, 0 = Weak / silent / uncompensated
  status: string;
  evidence: string;
}

export interface BenchmarkDeal {
  id: string;
  title: string;
  licensor: string;
  licensee: string;
  vertical: VerticalCategory;
  announced_date: string; // YYYY-MM-DD
  posture: TrainingPosture;
  protection_score: number; // 0..10 sum of 5 dimensions
  summary: string;
  source_title: string;
  source_url: string;
  clauses: Record<ClauseDimensionId, ClauseEntry>;
}

export const CLAUSE_DIMENSIONS: Array<{
  id: ClauseDimensionId;
  shortLabel: string;
  title: string;
  question: string;
}> = [
  {
    id: "third_party_training_ban",
    shortLabel: "3rd-Party Train Ban",
    title: "Third-Party Foundation Model Training Ban",
    question:
      "Does the agreement bar sublicensing or feeding data into outside AI model weights, fine-tuning, RLHF, or distillation?"
  },
  {
    id: "direct_consent_gate",
    shortLabel: "Consent Gate",
    title: "Direct Licensor Written Consent Gate",
    question:
      "Is prior express written consent from the data owner required before any new AI model training or external AI tool integration?"
  },
  {
    id: "workflow_ai_carveout",
    shortLabel: "Workflow AI Scope",
    title: "Internal / Agent Workflow AI Carve-Out",
    question:
      "Are operational AI features (search, agent tools, MCP connectors, summaries) cleanly bounded without granting open-ended derivative model rights?"
  },
  {
    id: "data_scope_and_retention",
    shortLabel: "Retention & Embeddings",
    title: "Session Retention, Embeddings & Kill-Switch",
    question:
      "Does the license restrict persistent caching/vector embeddings beyond a query, cover anonymized derivatives, and preserve an access cut-off?"
  },
  {
    id: "economics_and_audit",
    shortLabel: "Economics & Attribution",
    title: "Fee Disclosure, Broker/Creator Pass-Through & Attribution",
    question:
      "Are commercial compensation structure, brand attribution in AI outputs, or usage reporting obligations explicitly established?"
  }
];

export const BENCHMARK_DEALS: BenchmarkDeal[] = [
  {
    id: "mls-grid-addendum-2026-08",
    title: "MLS Grid Standard AI Use Addendum",
    licensor: "MLS GRID & Participating MLSs",
    licensee: "IDX / VOW Technology Vendors",
    vertical: "Real Estate / MLS",
    announced_date: "2026-08-12",
    posture: "3rd-Party Training Banned",
    protection_score: 10,
    summary:
      "Published contract addendum permitting only IDX/VOW AI search-response and participant marketing while explicitly banning fine-tuning, RLHF, distillation, and persistent vector embeddings beyond a single user session.",
    source_title: "MLS Grid AI Use Addendum (Official PDF)",
    source_url: "https://www.mlsgrid.com/s/MLS-Grid-AI-Use-Addendum.pdf",
    clauses: {
      third_party_training_ban: {
        score: 2,
        status: "Banned (incl. RLHF, distillation & anonymized derivatives)",
        evidence:
          "Section 1(d) & 3(b): Prohibits using MLS GRID Data—even if aggregated, de-identified, or anonymized—to train, fine-tune, align, embed, or distill model weights."
      },
      direct_consent_gate: {
        score: 2,
        status: "Prior express written MLS authorization",
        evidence:
          "All AI uses outside Permitted Search/Response and Permitted Marketing are prohibited unless an MLS provides prior express written approval."
      },
      workflow_ai_carveout: {
        score: 2,
        status: "Narrow IDX/VOW search & broker marketing carve-out",
        evidence:
          "Permits conversational search/response and participant listing marketing subject to full IDX/VOW attribution rules."
      },
      data_scope_and_retention: {
        score: 2,
        status: "Single-query retention + mandatory vendor kill-switch",
        evidence:
          "Section 3(a) & 3(c): Bars caching or retaining vector embeddings/retrieval indices beyond an individual user query; vendor must retain immediate AI cut-off controls."
      },
      economics_and_audit: {
        score: 2,
        status: "Strict participant attribution + anti-replication covenant",
        evidence:
          "Section 3(d)-(e): Requires preserving broker/MLS attribution and bars synthetic outputs aimed at replicating or competing with MLS feeds."
      }
    }
  },
  {
    id: "zillow-ntreis-2026-12",
    title: "Zillow Group × NTREIS AI-Era Data License",
    licensor: "North Texas Real Estate Info Systems (NTREIS, 53k+ subscribers)",
    licensee: "Zillow Group (Zillow, Trulia, StreetEasy)",
    vertical: "Real Estate / MLS",
    announced_date: "2026-12-17",
    posture: "3rd-Party Training Banned",
    protection_score: 9,
    summary:
      "Single unified MLS data license blocking third-party AI sublicensing and outside model training while permitting Zillow agent workflow tools, consumer display, and 100% broker revenue pass-through via NTREIS Rewards.",
    source_title: "Zillow Group & NTREIS Press Release (Dec 17, 2026)",
    source_url:
      "https://www.zillow.com/news/ntreis-and-zillow-group-announce-a-modern-data-license-built-for-the-ai-era/",
    clauses: {
      third_party_training_ban: {
        score: 2,
        status: "Banned for 3rd-party AI providers & outside models",
        evidence:
          "Explicitly prohibits Zillow from sublicensing NTREIS listing data to third-party AI providers for their own benefit or to train outside AI tools."
      },
      direct_consent_gate: {
        score: 2,
        status: "Explicit NTREIS consent required",
        evidence:
          "No third-party AI sublicensing or external model training is allowed without NTREIS's explicit direct consent."
      },
      workflow_ai_carveout: {
        score: 2,
        status: "Permitted for Zillow agent software & consumer portals",
        evidence:
          "Allows clearly bounded AI features powering Zillow agent tools and consumer search across Zillow.com, Trulia, StreetEasy, and Zillow-controlled MCP connectors."
      },
      data_scope_and_retention: {
        score: 1,
        status: "Live feed + private lockbox exclusion (TTL text private)",
        evidence:
          "Covers active portal/software feeds while keeping showing instructions and lockbox codes private; exact cache TTL text is not publicly published."
      },
      economics_and_audit: {
        score: 2,
        status: "100% broker revenue pass-through (NTREIS Rewards)",
        evidence:
          "NTREIS stated every dollar generated under the modernized license goes back to participating brokers via NTREIS Rewards; exact dollar figure not disclosed."
      }
    }
  },
  {
    id: "zillow-realtracs-2026-08",
    title: "Realtracs × Zillow MLS AI Guardrails License",
    licensor: "Realtracs (6-state Southeast MLS)",
    licensee: "Zillow Group (incl. ShowingTime, Follow Up Boss, dotloop)",
    vertical: "Real Estate / MLS",
    announced_date: "2026-08-05",
    posture: "3rd-Party Training Banned",
    protection_score: 8,
    summary:
      "Multi-state MLS renewal establishing explicit LLM/AI usage boundaries around broker-created listing content alongside expanded listing-activity reporting and suppression notices.",
    source_title: "RealtyWire Coverage of Realtracs–Zillow Agreement",
    source_url:
      "https://realtywire.com/realtracs-zillow-mls-data-license-ai-guardrails",
    clauses: {
      third_party_training_ban: {
        score: 2,
        status: "Restricted to defined approved AI uses",
        evidence:
          "Replaces broad prior terms with explicit LLM guardrails restricting listing content strictly to approved portal and agent-tool applications."
      },
      direct_consent_gate: {
        score: 1,
        status: "Contractual approved-use schedule",
        evidence:
          "Limits AI processing to enumerated approved uses negotiated with Realtracs; full contract text remains private."
      },
      workflow_ai_carveout: {
        score: 2,
        status: "Carve-out for search, analytics & Zillow agent suite",
        evidence:
          "Preserves uninterrupted AI-assisted listing search, market analytics, ShowingTime, Follow Up Boss, and dotloop workflows."
      },
      data_scope_and_retention: {
        score: 1,
        status: "Active MLS feed scope (embedding TTL not disclosed)",
        evidence:
          "Covers ongoing direct MLS listing feed; exact vector-retention language is not publicly published."
      },
      economics_and_audit: {
        score: 2,
        status: "Enhanced broker telemetry & suppression alerts",
        evidence:
          "Mandates granular listing-activity reporting to brokers plus alerts to Realtracs when agents approach Zillow Listing Access Standards suppression thresholds."
      }
    }
  },
  {
    id: "metro-mls-rule-2026-07",
    title: "Metro MLS Blanket AI & ML Prohibition Rule",
    licensor: "Metro MLS (Wisconsin)",
    licensee: "MLS Participants & Feed Subscribers",
    vertical: "Real Estate / MLS",
    announced_date: "2026-07-15",
    posture: "All AI Training Banned",
    protection_score: 8,
    summary:
      "Unilateral MLS board rule treating any AI training or machine learning use of MLS listing data as a material breach of the participation/feed agreement.",
    source_title: "RealAnalytica 2026 MLS AI Policy Survey (citing NAR)",
    source_url: "https://realanalytica.com/blog/can-chatgpt-use-mls-data.md",
    clauses: {
      third_party_training_ban: {
        score: 2,
        status: "Total ban on AI training or machine learning",
        evidence:
          "States: 'Metro MLS data may not be used for AI training or machine learning in any way.' Violation constitutes a material breach."
      },
      direct_consent_gate: {
        score: 2,
        status: "Material-breach default unless board-authorized",
        evidence:
          "No implied license exists under standard IDX/participant feeds; unauthorized ML ingestion triggers breach remedies."
      },
      workflow_ai_carveout: {
        score: 1,
        status: "No built-in agent/MCP workflow carve-out",
        evidence:
          "Blanket ML ban protects weights maximally but leaves zero safe harbor for benign agentic search or brokerage workflow tools without separate board amendment."
      },
      data_scope_and_retention: {
        score: 2,
        status: "Zero ML dataset download or retention permitted",
        evidence:
          "Bars exporting or retaining MLS records in any machine-learning pipeline."
      },
      economics_and_audit: {
        score: 1,
        status: "Enforcement via breach remedy (no AI fee schedule)",
        evidence:
          "Relies on compliance enforcement rather than a monetized AI licensing tier."
      }
    }
  },
  {
    id: "aws-moodys-mcp-2026-11",
    title: "Moody's Credit MCP on AWS Marketplace Data-as-a-Service",
    licensor: "Moody's Analytics",
    licensee: "Enterprise AWS Marketplace DaaS Subscribers",
    vertical: "Financial & B2B MCP",
    announced_date: "2026-11-23",
    posture: "MCP Ephemeral Query Only",
    protection_score: 9,
    summary:
      "12-month enterprise contract delivering Moody's credit intelligence directly to AI agents via Model Context Protocol (MCP) on AWS Marketplace without transferring underlying archive training rights.",
    source_title: "AWS Marketplace Data-as-a-Service — Moody's Credit MCP",
    source_url:
      "https://aws.amazon.com/marketplace/pp/prodview-2h4tlhbgnp5oc",
    clauses: {
      third_party_training_ban: {
        score: 2,
        status: "No foundation-model weight training or resale",
        evidence:
          "Enterprise DaaS subscription restricts use to internal decision workflows; redistribution and third-party model pre-training are barred."
      },
      direct_consent_gate: {
        score: 2,
        status: "Gated AWS Marketplace contract entitlement",
        evidence:
          "Access requires an active Moody's / AWS Marketplace contract entitlement and authenticated MCP credentials."
      },
      workflow_ai_carveout: {
        score: 2,
        status: "First-class MCP server grounding for enterprise agents",
        evidence:
          "Purpose-built MCP endpoint lets internal financial agents query live credit ratings and risk metrics at inference time."
      },
      data_scope_and_retention: {
        score: 1,
        status: "Live MCP query interface (custom enterprise retention)",
        evidence:
          "Delivers scoped query payloads rather than raw bulk weight-training dumps; exact cache window governed by customer master schedule."
      },
      economics_and_audit: {
        score: 2,
        status: "Public 12-month AWS Marketplace contract tiers",
        evidence:
          "Sold on transparent 12-month annual contract tiers metered and billed through AWS Marketplace DaaS."
      }
    }
  },
  {
    id: "aws-crunchbase-mcp-2026-11",
    title: "Crunchbase Predictive Market Intelligence (AWS DaaS MCP)",
    licensor: "Crunchbase",
    licensee: "Enterprise AWS Marketplace DaaS Subscribers",
    vertical: "Financial & B2B MCP",
    announced_date: "2026-11-23",
    posture: "MCP Ephemeral Query Only",
    protection_score: 9,
    summary:
      "Annual tiered AWS Marketplace Data-as-a-Service listing exposing Crunchbase private-company and predictive intelligence via MCP for enterprise AI agent workflows.",
    source_title:
      "AWS Marketplace — Crunchbase Predictive Market Intelligence",
    source_url:
      "https://aws.amazon.com/marketplace/pp/prodview-qbh23qidbvoze",
    clauses: {
      third_party_training_ban: {
        score: 2,
        status: "Bars external model training & dataset redistribution",
        evidence:
          "Commercial DaaS terms forbid training competing models or reselling underlying company graph records to outside AI vendors."
      },
      direct_consent_gate: {
        score: 2,
        status: "Explicit annual tier subscription gate",
        evidence:
          "MCP tool invocation requires provisioned enterprise subscription credentials."
      },
      workflow_ai_carveout: {
        score: 2,
        status: "Native MCP tool access for internal AI copilots",
        evidence:
          "Explicitly packaged on AWS Marketplace DaaS for live MCP agent retrieval and deal-scoring workflows."
      },
      data_scope_and_retention: {
        score: 1,
        status: "Scoped API/MCP responses over 12-month term",
        evidence:
          "Bounded by annual subscription term and seat/tier entitlements."
      },
      economics_and_audit: {
        score: 2,
        status: "Published 12-month contract tiers on AWS Marketplace",
        evidence:
          "Publicly listed annual contract pricing tiers with AWS Marketplace billing and audit trail."
      }
    }
  },
  {
    id: "gsk-onyx-bio-2026-12",
    title: "GSK × Onyx Bio Platform Access & Immune Data License",
    licensor: "Onyx Bio",
    licensee: "GSK (GlaxoSmithKline)",
    vertical: "Life Sciences / Bio",
    announced_date: "2026-12-16",
    posture: "Named Partner Training Licensed",
    protection_score: 7,
    summary:
      "Bilateral platform-access and data-licensing deal granting GSK rights to train immune-system AI models on longitudinal, de-identified patient immune trajectories and single-cell multiomics co-designed with Onyx.",
    source_title: "STAT News & Contract Pharma Coverage (Dec 16, 2026)",
    source_url:
      "https://www.statnews.com/2026/12/16/gsk-onyx-bio-ai-immune-data-deal/",
    clauses: {
      third_party_training_ban: {
        score: 1,
        status: "Named biopharma partner model training permitted",
        evidence:
          "Permits GSK to integrate Onyx datasets into GSK's proprietary AI immune models; no open sublicensing to general foundation-model labs."
      },
      direct_consent_gate: {
        score: 2,
        status: "Bilateral platform agreement + study participant consent",
        evidence:
          "Executed as a dedicated Platform Access and Data License Agreement over consented, de-identified cohort participants."
      },
      workflow_ai_carveout: {
        score: 1,
        status: "Full R&D model training + biological simulation",
        evidence:
          "Goes beyond query-only RAG: GSK Chief AI Officer confirmed data will directly inform and train GSK's immune-dynamics models."
      },
      data_scope_and_retention: {
        score: 2,
        status: "De-identified longitudinal multiomics + co-generated cohorts",
        evidence:
          "Covers repeated clinical, DNA, protein, and epigenetic trajectories plus new cohorts co-designed around GSK research hypotheses."
      },
      economics_and_audit: {
        score: 1,
        status: "Commercial upfront/milestone terms not disclosed",
        evidence:
          "Paid bilateral commercial license, but financial deal size and royalty structure were not publicly disclosed."
      }
    }
  },
  {
    id: "nyt-google-2026-12",
    title: "The New York Times × Google Multiyear AI Content Agreement",
    licensor: "The New York Times Company",
    licensee: "Google",
    vertical: "News & Media",
    announced_date: "2026-12-15",
    posture: "Named Partner Training Licensed",
    protection_score: 6,
    summary:
      "Multiyear commercial content agreement allowing Google to train AI models on NYT journalism and surface summaries and excerpts across Google AI products, contrasting with NYT's ongoing lawsuits against unlicensed scrapers.",
    source_title: "The Verge / NYTCo Press Announcement (Dec 15, 2026)",
    source_url: "https://www.theverge.com/tech/1056950/nyt-google-ai-licensing-deal",
    clauses: {
      third_party_training_ban: {
        score: 1,
        status: "Frontier model training explicitly granted to Google",
        evidence:
          "Permits Google to train its AI models on NYT articles (unlike Zillow–NTREIS or MLS Grid), while NYT continues suing unlicensed labs (OpenAI, Perplexity, xAI/SpaceX)."
      },
      direct_consent_gate: {
        score: 2,
        status: "Bilateral multiyear commercial license",
        evidence:
          "Replaces unilateral web scraping with an explicit negotiated multiyear publisher agreement."
      },
      workflow_ai_carveout: {
        score: 1,
        status: "Broad grant: weight training + AI summaries & excerpts",
        evidence:
          "Covers both underlying model training and consumer-facing summaries/excerpts across Google's AI product suite."
      },
      data_scope_and_retention: {
        score: 1,
        status: "Multiyear editorial corpus (weight unlearning not disclosed)",
        evidence:
          "Once articles are trained into foundation model weights, post-term deletion/unlearning guarantees are not publicly disclosed."
      },
      economics_and_audit: {
        score: 1,
        status: "Paid multiyear deal + citation excerpts (dollar value private)",
        evidence:
          "Commercial multiyear payment plus product excerpt display, though exact annual fee is undisclosed."
      }
    }
  }
];
