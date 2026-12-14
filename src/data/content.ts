// Static content used across pages. Facts and dates checked December 2026.

export const brand = {
  name: "Applied AI Path",
  tagline: "Become an applied AI engineer. A free, project-based career track from Python to offers.",
  track: "Applied AI Engineer",
};

export const roles = [
  { role: "Applied AI engineer", builds: "Products and features on top of LLMs: RAG, agents, extraction, copilots", skills: "Software engineering, LLM APIs, retrieval, evals, product sense", interviews: "Practical builds, take-homes with evals, GenAI system design", me: true },
  { role: "ML engineer", builds: "Models trained on company data, and the pipelines that serve them", skills: "ML theory, training pipelines, feature stores, MLOps", interviews: "ML fundamentals, ML system design, coding" },
  { role: "Data scientist", builds: "Analyses, experiments, forecasts, decision support", skills: "Statistics, SQL, experimentation, communication", interviews: "Stats, SQL, product case studies" },
  { role: "Research engineer", builds: "New models, training methods, large-scale training runs", skills: "Deep learning, distributed systems, reading papers", interviews: "ML depth, performance coding, research discussion" },
  { role: "Forward-deployed engineer", builds: "AI solutions built with and for specific customers", skills: "Applied AI skills plus scoping and customer communication", interviews: "Customer role-play, live build, system design" },
];

/** The portfolio built across the track. courseId links to the course that owns the project. */
export const portfolio = [
  { name: "Notes API", courseId: "p1", blurb: "The typed, tested FastAPI + Postgres template you reuse for every later project.", stack: ["FastAPI", "Postgres", "pytest", "Docker", "CI"] },
  { name: "DocParse", courseId: "p3", blurb: "Documents in, validated JSON out, across two LLM providers with retries and cost logging.", sprintBlurb: "Documents in, validated JSON out, with retries, cost logging and a field-accuracy score on a small labelled set.", stack: ["Claude", "OpenAI", "Pydantic", "Instructor"] },
  { name: "EvalKit", courseId: "p4", blurb: "Golden dataset, code checks and a calibrated LLM judge that gate every pull request.", stack: ["promptfoo", "Langfuse", "GitHub Actions"] },
  { name: "Ask-the-Docs", courseId: "p5", blurb: "Hybrid-search RAG with reranking, citations and an ablation table that proves each part.", sprintBlurb: "Hybrid-search RAG with citations and a small eval set reporting recall@k and faithfulness.", stack: ["pgvector", "BM25", "Cross-encoder", "Ragas"] },
  { name: "Ops agent + MCP server", courseId: "p6", blurb: "A domain agent with its own MCP server, budgets, human approval and agent evals.", sprintBlurb: "A focused agent on your own MCP server, with step budgets, approval for writes and a task-success eval.", stack: ["MCP", "Claude Agent SDK", "Tracing"] },
  { name: "Production hardening", courseId: "p7", blurb: "Auth, rate limits, guardrails, dashboards and real users on your flagship project.", stack: ["LiteLLM", "OpenTelemetry", "k6"] },
  { name: "Small model, big win", courseId: "p8", blurb: "A LoRA fine-tune of a small open model that matches a frontier prompt at a fraction of the cost.", stack: ["Unsloth", "vLLM", "Hugging Face"] },
  { name: "Design doc + portfolio", courseId: "p10", blurb: "A senior-grade design doc and a portfolio a recruiter understands in two minutes.", sprintBlurb: "One GenAI design doc and a portfolio page that explains your three sprint projects in two minutes.", stack: ["Excalidraw", "Loom", "Blog"] },
];

export const interviewLoop = [
  { name: "Recruiter screen", duration: "30 min", text: "Motivation, background, logistics. Have a crisp two-minute story and one project to name." },
  { name: "Technical screen", duration: "45–60 min", text: "LeetCode easy/medium or practical coding: parse data, call an API, write tests. Sometimes LLM concepts." },
  { name: "Take-home or live build", duration: "2 hours to a week", text: "Build a RAG, agent or extraction system with an eval set and a short write-up of trade-offs." },
  { name: "System design", duration: "45–60 min", text: "A GenAI system end to end (RAG, agent, chatbot, voice), plus classic scaling questions." },
  { name: "Project deep dive", duration: "45 min", text: "One project in depth. Know every number and every decision in your README." },
  { name: "Behavioral", duration: "30–45 min", text: "Ownership, ambiguity, disagreement, failure. Forward-deployed roles often add a customer role-play." },
];

export const takeHomes = [
  { brief: "Given 50 markdown docs, build a Q&A service, write a 20-question eval set and report recall@5 and faithfulness.", hours: 6 },
  { brief: "Given 200 labelled support tickets, build an LLM classifier and router. Report precision and recall per class and cost per 1,000 tickets.", hours: 4 },
  { brief: "Build an agent that answers questions over a SQLite database (text-to-SQL) with read-only, safe execution and 25 test questions.", hours: 6 },
  { brief: "Build an LLM judge for “helpfulness” and calibrate it against 100 provided human labels. Report agreement.", hours: 4 },
  { brief: "Extract structured data from 30 PDFs into a schema and report field-level accuracy against a hand-labelled set.", hours: 4 },
];

export const takeHomeChecks = [
  "Scope cut deliberately, and said out loud in the README",
  "An eval set and numbers, even small: this is the biggest differentiator",
  "Error analysis: three failure examples and what you'd fix next",
  "Simple architecture you can defend; no framework you can't explain",
  "One command to run it, tests that pass, clear cost and latency notes",
];

export const designPrompts = [
  "Enterprise knowledge assistant over Drive, Slack and Confluence for 10,000 employees, respecting document permissions",
  "Customer-support agent that issues refunds through tools, with human approval above a threshold",
  "Coding assistant for a 500-engineer company's private codebase: autocomplete and chat",
  "Meeting summarizer that extracts action items and syncs them to a task tracker",
  "Text-to-SQL analytics assistant for non-technical users",
  "Invoice pipeline: 1M documents a month to structured data, with a human review queue",
  "Real-time voice agent for restaurant bookings, under 800 ms per turn",
  "Inference service that batches requests on a few GPUs: throughput versus latency",
  "Content moderation combining cheap classifiers with LLM review",
  "Personalized newsletter generator for 5M users: batch pipeline and cost",
  "Multi-tenant “chat with your data” SaaS: isolation and cost attribution per tenant",
  "Deep-research agent that browses the web and writes cited reports",
];

export interface Program {
  name: string;
  url: string;
  by: string;
  note: string;
  price: string;
  dates?: string;
}

export const programs: { tier: string; blurb: string; items: Program[] }[] = [
  {
    tier: "Free, structured",
    blurb: "Enough on their own. Use them as the backbone of the phases they cover.",
    items: [
      { name: "LLM Zoomcamp", url: "https://github.com/DataTalksClub/llm-zoomcamp", by: "DataTalks.Club", note: "RAG, vector search, agents, evals, monitoring. The 2026 cohort ran June–September; the next one (graded homework, certificate) isn't announced yet.", price: "Free", dates: "Self-paced any time" },
      { name: "Hugging Face courses", url: "https://huggingface.co/learn", by: "Hugging Face", note: "LLM, Agents, MCP and fine-tuning courses, several with certificates.", price: "Free", dates: "Self-paced" },
      { name: "5-Day AI Evaluation Intensive", url: "https://www.kaggle.com/competitions/5-day-ai-evaluation-intensive-course-with-google/overview", by: "Google × Kaggle", note: "Whitepapers, codelabs and livestreams. Past agent intensives stay online as Kaggle Learn guides.", price: "Free", dates: "Live 25–29 Jan 2027" },
      { name: "Anthropic Academy", url: "https://anthropic.skilljar.com/", by: "Anthropic", note: "Self-paced courses with certificates: Claude API, MCP, agent skills, Claude Code.", price: "Free", dates: "Self-paced" },
    ],
  },
  {
    tier: "Low cost",
    blurb: "Good structure for little money. Pick one if you like video courses.",
    items: [
      { name: "DeepLearning.AI short courses", url: "https://www.deeplearning.ai/courses/", by: "DeepLearning.AI", note: "1–2 hour courses built with Anthropic, OpenAI, Google and others. Videos are free; some labs and certificates need a Pro subscription.", price: "Free / Pro" },
      { name: "Retrieval Augmented Generation", url: "https://www.coursera.org/learn/retrieval-augmented-generation-rag", by: "DeepLearning.AI on Coursera", note: "A full RAG course with graded labs. Anthropic's Claude API course is also on Coursera.", price: "Freemium" },
      { name: "AI Engineer Core Track", url: "https://www.udemy.com/courses/search/?q=Ed%20Donner%20AI%20Engineer%20Core%20Track", by: "Ed Donner on Udemy", note: "Long, project-heavy video course on LLM engineering, RAG, QLoRA and agents, with an Agentic Track sequel.", price: "About $15–25 on sale" },
    ],
  },
  {
    tier: "Premium cohorts",
    blurb: "Only if you need deadlines, feedback and peers. Not required for this track.",
    items: [
      { name: "AI Evals for Engineers & PMs", url: "https://maven.com/parlance-labs/evals", by: "Hamel Husain & Shreya Shankar, Maven", note: "About 8 weeks live. The best-known evals course.", price: "$4,500 listed", dates: "30 Jan – 27 Mar 2027" },
      { name: "The AI Engineering Bootcamp", url: "https://maven.com/aimakerspace/ai-eng-bootcamp", by: "AI Makerspace, Maven", note: "6 weeks live, about 10 hours a week, weekly builds and a demo day.", price: "$3,000", dates: "Starts 11 Jan or 22 Feb 2027" },
      { name: "End-to-End AI Engineering Bootcamp", url: "https://maven.com/swirl-ai/end-to-end-ai-engineering", by: "Aurimas Griciūnas (Swirl AI), Maven", note: "8 weeks live, 20 sessions.", price: "$2,200", dates: "18 Jan – 14 Mar 2027" },
      { name: "Mock interviews", url: "https://interviewing.io/", by: "interviewing.io or Aced (formerly Exponent)", note: "Paid mock interviews with engineers from top companies. Most useful in the last course.", price: "Paid per session" },
    ],
  },
];

export const news = [
  { name: "Simon Willison's weblog", url: "https://simonwillison.net/", note: "Daily, hands-on notes on new models, tools and prompt injection" },
  { name: "Latent Space", url: "https://latent.space/", note: "Newsletter, podcast and the daily AI News recap for AI engineers; the yearly reading list is gold" },
  { name: "Anthropic Engineering", url: "https://www.anthropic.com/engineering", note: "Deep posts on agents, context engineering, tools and evals" },
  { name: "OpenAI Cookbook", url: "https://developers.openai.com/cookbook", note: "Worked examples for new API features" },
  { name: "Google Developers Blog", url: "https://developers.googleblog.com/", note: "Gemini API, ADK and model launches" },
  { name: "Hugging Face Daily Papers", url: "https://huggingface.co/papers", note: "The research worth skimming, voted by the community" },
  { name: "Hamel Husain", url: "https://hamel.dev/", note: "Evals and improving AI products, from practice" },
  { name: "Eugene Yan", url: "https://eugeneyan.com/", note: "Patterns for LLM systems, evals and recsys" },
  { name: "Chip Huyen", url: "https://huyenchip.com/blog/", note: "Long-form essays on AI engineering and agents" },
  { name: "Interconnects", url: "https://www.interconnects.ai/", note: "Nathan Lambert on post-training and open models" },
  { name: "The Batch", url: "https://www.deeplearning.ai/the-batch/", note: "Weekly news digest from DeepLearning.AI" },
  { name: "AI Engineer on YouTube", url: "https://www.youtube.com/@aiDotEngineer", note: "Conference talks from teams shipping AI products" },
  { name: "Ahead of AI", url: "https://magazine.sebastianraschka.com/", note: "Sebastian Raschka explains new LLM architectures, reasoning and training research for practitioners" },
  { name: "Philipp Schmid", url: "https://www.philschmid.de/", note: "Short, practical guides on agents, context engineering and the Gemini and open-model ecosystem" },
  { name: "Jason Liu", url: "https://jxnl.co/writing/", note: "RAG, structured outputs and evals, from consulting on real systems" },
  { name: "Lil'Log", url: "https://lilianweng.github.io/", note: "Lilian Weng's deep, well-cited surveys of agents, reasoning and hallucination; few posts, all worth reading" },
];

export const studyRules = [
  { title: "Build more than you watch", text: "About 60% of your hours should be code. Every resource ends in a commit." },
  { title: "Evals from day one", text: "Every project ships with a test set and numbers in the README." },
  { title: "Write the core loops by hand first", text: "Then use Claude Code or Cursor to go faster. You must be able to explain every line." },
  { title: "Learn in public", text: "One short post per course: what you built, what broke, what the numbers said." },
  { title: "Review weekly", text: "Keep a log and drill the question bank. Spaced repetition beats rereading." },
  { title: "Don't framework-hop", text: "Learn the primitives (raw API calls, your own agent loop), then one framework well." },
];

/** Illustrative prices for the worked cost example (per million tokens). */
export const costAssumptions = {
  dailyUsers: 100_000,
  conversationsPerUser: 4,
  turnsPerConversation: 3,
  inputTokens: 4000,
  outputTokens: 300,
  cachedPrefixTokens: 2500,
  large: { input: 3, output: 15 },
  small: { input: 1, output: 5 },
  cachedDiscount: 0.1,
  routedShare: 0.6,
};
