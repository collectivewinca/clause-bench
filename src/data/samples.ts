export interface SampleContract {
  id: string;
  label: string;
  tag: string;
  expected_band: "high_risk" | "medium_risk" | "gold_standard";
  recommended_benchmark_id: string;
  description: string;
  text: string;
}

export const SAMPLE_CONTRACTS: SampleContract[] = [
  {
    id: "silent-saas-tos",
    label: "Silent SaaS Vendor ToS ('Service Improvement' Trap)",
    tag: "High Risk · Typical Vendor Trap",
    expected_band: "high_risk",
    recommended_benchmark_id: "zillow-ntreis-2026-12",
    description:
      "Common B2B SaaS agreement that claims customer ownership on line 1, then silently grants perpetual, irrevocable rights to train ML models on 'aggregated or de-identified' customer feeds.",
    text: `DATA PLATFORM SUBSCRIPTION TERMS (SECTION 4 — DATA RIGHTS & ANALYTICS)

4.1 Customer Data Ownership. As between the Parties, Customer retains all right, title, and interest in and to raw Customer Records uploaded to the Platform.

4.2 License to Host and Improve Services. Customer hereby grants Vendor and its affiliates, subcontractors, and technology partners a worldwide, perpetual, irrevocable, royalty-free, sublicensable license to host, copy, process, analyze, and create derivative works from Customer Records in order to operate, maintain, personalize, develop, and improve Vendor's current and future products, machine learning algorithms, predictive models, and artificial intelligence features.

4.3 Aggregated and De-Identified Data. Notwithstanding anything to the contrary in this Agreement, Vendor may strip direct personal identifiers from Customer Records to create De-Identified or Aggregated Datasets. Vendor shall exclusively own all right, title, and interest in all De-Identified Datasets, vector embeddings, model weights, and fine-tuned checkpoints derived therefrom, all of which shall survive termination or expiration of this Agreement without restriction or accounting to Customer.

4.4 Third-Party Subprocessors. Vendor may transmit Customer Records to third-party foundation model APIs selected by Vendor in its sole discretion. Vendor makes no representation regarding third-party model retention windows.`
  },
  {
    id: "legacy-idx-feed",
    label: "Legacy Pre-AI IDX / Portal Data Feed License",
    tag: "Medium-High Risk · Silent on RAG & MCP",
    expected_band: "high_risk",
    recommended_benchmark_id: "zillow-ntreis-2026-12",
    description:
      "Pre-2025 listing feed contract that covers public web display and brokerage search but says nothing about LLM training, MCP connectors, persistent vector indices, or kill-switches.",
    text: `REGIONAL LISTING SYNDICATION & PORTAL DISPLAY AGREEMENT (2022 FORM)

2.1 Grant of Display License. Licensor grants Portal a non-exclusive, revocable license during the Term to ingest the Licensed Feed via RETS/Web API and display active property listings, photographs, and remarks on Portal's consumer websites and mobile applications.

2.2 Permitted Analytics. Portal may compute automated valuation estimates, neighborhood market trends, and internal search ranking signals using the Licensed Feed to assist consumers and participating real estate agents on Portal's owned properties.

2.3 Sublicensing and Scraping. Portal shall not sell raw bulk downloads of the Licensed Feed to unaffiliated data brokers and shall use commercially reasonable robots.txt measures against automated bulk harvesting.

2.4 Refresh and Termination. Portal shall refresh active listings at least every 15 minutes and remove off-market listings from public consumer search within 48 hours. Upon termination, Portal shall cease public display of the Licensed Feed within ten (10) business days. (Agreement contains no definitions or provisions addressing artificial intelligence, foundation model training, embeddings, retrieval-augmented generation, or external AI assistant connectors.)`
  },
  {
    id: "mls-grid-gold",
    label: "MLS Grid AI Use Addendum (Aug 2026 Guardrail Standard)",
    tag: "Gold Standard · 10/10 Licensor Control",
    expected_band: "gold_standard",
    recommended_benchmark_id: "mls-grid-addendum-2026-08",
    description:
      "Strict 2026 vertical data addendum permitting inference-time search/marketing while explicitly prohibiting weight training, RLHF, distillation, and persistent embeddings.",
    text: `AI USE ADDENDUM TO DATA LICENSE AGREEMENT

1. Authorized AI Use Only. Licensee may use Licensed Data with AI Tools solely for (i) Permitted Search/Response Use and (ii) Permitted Participant Marketing Use. All other use of Licensed Data with any AI Tool is strictly prohibited unless Licensor provides prior express written approval.

2. Definition of Prohibited AI Training. "AI Training" means any use of Licensed Data to train, fine-tune, align, embed, distill, or incorporate data into an AI Tool's underlying model, weights, parameters, or knowledge base, including RLHF, model distillation, and creation of vector embeddings, retrieval indices, or knowledge graphs that persist beyond a single user session, or any use enabling an AI Tool to generate outputs derived from Licensed Data without contemporaneous licensed feed access.

3. Mandatory Technical & Contractual Controls.
(a) Ephemeral Query Retention: Licensed Data may not be cached, stored, archived, or retained by an AI Tool beyond the duration reasonably necessary to fulfill an individual user query.
(b) No De-Identification Loophole: Licensed Data, in any form and whether or not aggregated, de-identified, or anonymized, may not be used for AI Training without prior express written authorization of Licensor.
(c) Immediate Kill-Switch: Licensee must retain and exercise the technical ability to restrict, suspend, and terminate any AI Tool's access to Licensed Data at any time upon Licensor notice.
(d) Attribution & Anti-Replication: Outputs must preserve full Licensor and Participant attribution under IDX/VOW rules and may never generate synthetic datasets designed to replicate or compete with Licensor's data feed.`
  },
  {
    id: "publisher-commercial-ai",
    label: "Commercial Publisher AI Training & Grounding Grant",
    tag: "Negotiated Grant · Paid Training + RAG",
    expected_band: "medium_risk",
    recommended_benchmark_id: "nyt-google-2026-12",
    description:
      "Paid bilateral publisher license granting a named AI lab model-training and grounded-summary rights, but lacking post-termination weight unlearning or downstream sublicensing walls.",
    text: `STRATEGIC EDITORIAL CONTENT & AI LICENSING SUMMARY TERM SHEET

1. Scope of AI Grant. Publisher grants AI Partner a non-exclusive, three-year license across Publisher's current and archival text corpus to (a) pre-train and fine-tune AI Partner's proprietary foundation models, and (b) retrieve and display concise summaries, headlines, and short excerpts in AI Partner's conversational search products.

2. Attribution & Linkbacks. Whenever AI Partner's consumer interface surfaces a grounded summary drawing materially from a Publisher article published within the trailing 90 days, AI Partner shall display Publisher's masthead badge and a direct hyperlink to the canonical article URL.

3. Consideration. AI Partner shall pay Publisher an annual fixed license fee in quarterly installments plus usage-tier bonuses tied to grounded citation impressions.

4. Post-Term Model Weights & Affiliates. Upon expiration, AI Partner shall cease ingesting new Publisher articles and purge raw article caches within 30 days; however, AI Partner shall not be required to retrain, delete, or unlearn model weights or parameters already trained during the Term. AI Partner may make trained models available through its enterprise cloud API platform.`
  }
];
