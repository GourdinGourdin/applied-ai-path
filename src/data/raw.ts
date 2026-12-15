// Curriculum content, extracted from the original roadmap page.
// Item ids are index-based (e.g. "p5-r3" = course 5, resource 3): keep array order stable,
// or saved progress will point at the wrong items.
import type { Course, Question, QuestionGroup } from "./types";

export const rawCourses: Omit<Course, "slug" | "level" | "color" | "icon" | "summary" | "skills">[] = [

{id:"p0",s:"Orient and set up",t:"Orient and set up",
goal:"Understand the job you're training for, set up your machine and API accounts, and start a public learning log.",
why:"Most people stall because the target is vague. This week makes it concrete, and the setup removes friction from every later course.",
topics:["What an applied AI engineer builds day to day: features and products on top of foundation models","How the role differs from ML engineer, data scientist and research engineer","Python 3.12+ managed with uv, an editor (VS Code or Cursor), git and a GitHub account","API keys and hard spending limits for Claude, OpenAI and Gemini","Using AI coding assistants as a tutor without skipping the learning"],
res:[
{t:"The Rise of the AI Engineer",u:"https://www.latent.space/p/ai-engineer",s:"swyx, Latent Space",k:"Free",h:0.5,c:1,n:"The essay that named the role."},
{t:"Software Is Changing (Again)",u:"https://www.youtube.com/watch?v=LCEmiRjPEtQ",s:"Andrej Karpathy, YC talk",k:"Free",h:0.75,c:1,n:"Software 1.0, 2.0 and 3.0: where LLM apps fit."},
{t:"How I use LLMs",u:"https://www.youtube.com/watch?v=EWvNQjAaOHw",s:"Andrej Karpathy",k:"Free",h:2,c:1,n:"A power user's tour of what today's models can do."},
{t:"uv documentation",u:"https://docs.astral.sh/uv/",s:"Astral",k:"Free",h:0.5,c:1,n:"Fast Python and package manager. Use it for every project."},
{t:"Claude API: get started",u:"https://platform.claude.com/docs/en/get-started",s:"Anthropic",k:"Free",h:0.5,c:1},
{t:"OpenAI API quickstart",u:"https://developers.openai.com/api/docs/quickstart",s:"OpenAI",k:"Free",h:0.5,c:1},
{t:"Gemini API quickstart",u:"https://aistudio.google.com/docs/get-started",s:"Google",k:"Free",h:0.5,c:1,n:"Google AI Studio has a free tier, handy for experiments."}],
xh:3,
ex:["Call Claude, GPT and Gemini from one Python script; print tokens used and cost per call","Set a monthly spend limit (about $20–50) in each provider's console","Create a public GitHub repo, ai-engineering-journey, with a weekly log template"],
exit:["Explain in two sentences what an applied AI engineer does","Run one script that calls three providers and reports cost"]},

{id:"p1",s:"Software foundations",t:"Software engineering foundations",
goal:"Write clean, typed, tested Python and ship a small web API with a database.",
why:"Applied AI engineering is mostly software engineering. Interviewers reject people who can prompt but can't write production code. Professional developers: skim this and just build the template project.",
topics:["Python: functions, classes, dataclasses, type hints, comprehensions, generators, exceptions, context managers","async/await and concurrency: LLM calls are slow I/O you'll run in parallel","Pydantic models and validation","HTTP, REST, JSON, status codes and auth headers; calling APIs with httpx","FastAPI: routes, dependency injection, background tasks, streaming responses (SSE)","SQL and Postgres: SELECT, JOIN, GROUP BY, indexes, migrations","Testing with pytest; linting and formatting with Ruff","Git: branches, pull requests, rebasing; the command line","Docker and docker compose","Optional but valuable: TypeScript and Next.js, which many AI product teams ship in"],
res:[
{t:"CS50's Introduction to Programming with Python",u:"https://cs50.harvard.edu/python/",s:"Harvard",k:"Free",h:40,c:1,w:"n",n:"The best structured start if you're new. Do the problem sets."},
{t:"Exercism Python track",u:"https://exercism.org/tracks/python",s:"Exercism",k:"Free",h:20,c:1,w:"n",n:"Small exercises with mentor feedback, to build fluency."},
{t:"Pro Git, chapters 1–3",u:"https://git-scm.com/book/en/v2",s:"Scott Chacon",k:"Free",h:5,c:1,w:"n"},
{t:"The Missing Semester of Your CS Education",u:"https://missing.csail.mit.edu/",s:"MIT",k:"Free",h:10,c:1,w:"ns",n:"Shell, editors, git, debugging: the tools nobody teaches."},
{t:"Async IO in Python",u:"https://realpython.com/async-io-python/",s:"Real Python",k:"Free",h:6,c:1,w:"ns",n:"Also read their type-hints guide."},
{t:"FastAPI tutorial",u:"https://fastapi.tiangolo.com/tutorial/",s:"FastAPI docs",k:"Free",h:8,c:1},
{t:"Pydantic: models",u:"https://pydantic.dev/docs/validation/latest/concepts/models/",s:"Pydantic docs",k:"Free",h:2,c:1},
{t:"SQLBolt",u:"https://sqlbolt.com/",s:"SQLBolt",k:"Free",h:5,c:1,w:"ns",n:"Interactive SQL lessons."},
{t:"pytest: get started",u:"https://docs.pytest.org/en/stable/getting-started.html",s:"pytest docs",k:"Free",h:3,c:1,w:"ns"},
{t:"Docker: get started",u:"https://docs.docker.com/learn/",s:"Docker docs",k:"Free",h:5,c:1,w:"ns"},
{t:"TypeScript handbook",u:"https://www.typescriptlang.org/docs/handbook/intro.html",s:"Microsoft",k:"Free",h:10,c:0,n:"Optional. Worth it if you target product-heavy startups."},
{t:"Automate the Boring Stuff with Python",u:"https://automatetheboringstuff.com/",s:"Al Sweigart",k:"Free",h:15,c:0,n:"Optional, friendly practice for beginners."}],
xh:{new:10,some:6,dev:1},
ex:["Fetch 50 URLs concurrently with httpx, a semaphore and retries","Write pytest tests, edge cases included, for a function that parses messy dates","Run a small app with Postgres using docker compose","Add a GitHub Actions workflow that runs Ruff and pytest on every pull request"],
proj:{t:"Notes API",h:{new:30,some:20,dev:4},d:"A FastAPI service with Postgres, Pydantic, pytest and CI, containerized and deployed (Render, Fly.io or Railway). It becomes the template for every later project.",a:["CRUD endpoints with validation and proper status codes","80%+ test coverage, green CI on every PR","One-command local start with docker compose","Deployed URL and setup steps in the README"]},
exit:["Build and deploy a typed, tested FastAPI service with a database without a tutorial","Explain async versus threads for I/O-bound work","Review a pull request and explain what you'd change"]},

{id:"p2",s:"How LLMs work",t:"How LLMs actually work",
goal:"Build the mental model interviewers probe: tokens, embeddings, attention, training stages, sampling, and why models fail.",
why:"You won't train frontier models, but every decision about cost, latency, failure modes and model choice comes from understanding what's inside.",
topics:["Just enough math: vectors, dot product, cosine similarity, matrix multiplication, softmax, gradients as intuition","ML basics: supervised learning, loss, gradient descent, overfitting, train/validation/test, precision, recall, F1","Neural networks and backpropagation","Tokenization (BPE) and the odd failures it causes: spelling, arithmetic, cost in other languages","Embeddings and semantic similarity","Transformers: self-attention, multi-head attention, positional encoding, decoder-only models","Training stages: pretraining, supervised fine-tuning, RLHF and DPO, reinforcement learning for reasoning","Inference: sampling, temperature, top-p, logprobs, KV cache, context windows and their cost","Reasoning models, test-time compute and multimodal models","Hallucination, sycophancy, prompt sensitivity, knowledge cutoffs: causes, not just symptoms","The model landscape: closed versus open-weight, size tiers, price and latency trade-offs"],
res:[
{t:"Neural networks series",u:"https://www.3blue1brown.com/?topic=neural-networks",s:"3Blue1Brown",k:"Free",h:4,c:1,n:"Includes the visual chapters on transformers and attention."},
{t:"Essence of linear algebra",u:"https://www.3blue1brown.com/?topic=linear-algebra",s:"3Blue1Brown",k:"Free",h:3,c:1},
{t:"Machine Learning Crash Course",u:"https://developers.google.com/machine-learning/crash-course",s:"Google",k:"Free",h:12,c:1,n:"Fundamentals, metrics and embeddings, with exercises."},
{t:"Deep Dive into LLMs like ChatGPT",u:"https://www.youtube.com/watch?v=7xTGNNLPyMI",s:"Andrej Karpathy",k:"Free",h:3.5,c:1,n:"The full pipeline from internet text to assistant, in one sitting."},
{t:"Let's build GPT: from scratch, in code",u:"https://www.youtube.com/watch?v=kCc8FmEb1nY",s:"Andrej Karpathy",k:"Free",h:8,c:1,n:"Two hours of video; code along, which takes longer."},
{t:"Let's build the GPT tokenizer",u:"https://www.youtube.com/watch?v=zduSFxRajkE",s:"Andrej Karpathy",k:"Free",h:4,c:1},
{t:"The Illustrated Transformer",u:"https://jalammar.github.io/illustrated-transformer/",s:"Jay Alammar",k:"Free",h:1.5,c:1},
{t:"Hands-On Large Language Models",u:"https://www.llm-book.com/",s:"Alammar & Grootendorst, O'Reilly",k:"Paid",h:10,c:1,n:"Chapters 1–5 now; chapter 8 again in the RAG course. Clearest diagrams in print."},
{t:"Hugging Face LLM Course, chapters 1–3",u:"https://huggingface.co/learn/llm-course",s:"Hugging Face",k:"Free",h:6,c:1},
{t:"Neural Networks: Zero to Hero",u:"https://karpathy.ai/zero-to-hero.html",s:"Andrej Karpathy",k:"Free",h:30,c:0,n:"Optional deep path: backprop by hand up to GPT."},
{t:"Build a Large Language Model (From Scratch)",u:"https://www.manning.com/books/build-a-large-language-model-from-scratch",s:"Sebastian Raschka, Manning",k:"Paid",h:40,c:0,n:"Optional. Pretraining and fine-tuning a GPT in PyTorch."},
{t:"StatQuest",u:"https://www.youtube.com/@statquest",s:"Josh Starmer",k:"Free",h:5,c:0,n:"Optional, for stats and ML concepts that won't stick."}],
xh:8,
ex:["Implement cosine similarity and softmax in NumPy, then check them against a library","Tokenize the same paragraph in English and two other languages with tiktoken and a Hugging Face tokenizer; compare counts","Request logprobs from an API and chart how temperature changes the token distribution","Embed 1,000 sentences, cluster them and plot with UMAP"],
proj:{t:"Tiny GPT and an explainer",h:12,d:"Train a small character-level GPT on text you like by following Karpathy, then write a one-page explainer of attention in your own words with your own diagram.",a:["The model trains and generates text on your machine or Colab","You can change the context length and explain what happens","Explainer published in your repo or blog"]},
exit:["Walk through what happens between a prompt and the next token, without notes","Explain why temperature 0 can still vary between runs","Explain why RAG, not fine-tuning, is the usual fix for missing facts","Explain the KV cache and why long prompts cost more"]},

{id:"p3",s:"LLM APIs and prompting",t:"Building with LLM APIs",
goal:"Use the Claude, OpenAI and Gemini APIs fluently and make models do exactly what you need, reliably and cheaply.",
why:"This is the daily craft of the job: prompts, structured outputs, streaming, caching and cost control.",
topics:["Messages APIs: roles, system prompts, multi-turn state, stop reasons (Claude Messages, OpenAI Responses, Gemini)","Streaming with server-sent events, and showing partial output in a UI","Prompting: clear instructions, roles, XML tags, few-shot examples, chain of thought, extended thinking, prompt chaining","Structured outputs: JSON schema, tool-based extraction, Pydantic with Instructor, validation and retries","Context engineering: what goes in the window, in what order, and how to avoid context rot","Multimodal input: images and PDFs","Tokens, pricing and latency; prompt caching; batch APIs at about half price for offline work","Reliability: rate limits, retries with exponential backoff, timeouts, provider fallbacks","Model selection: small and fast versus large and smart; routing by difficulty","Provider-agnostic wrappers such as LiteLLM, and when a framework is overkill"],
res:[
{t:"Anthropic Academy: Claude API courses",u:"https://anthropic.skilljar.com/",s:"Anthropic",k:"Free",h:8,c:1,n:"Start with Claude Platform 101 or Building with the Claude API. Certificates included."},
{t:"Prompt engineering interactive tutorial",u:"https://github.com/anthropics/prompt-eng-interactive-tutorial",s:"Anthropic",k:"Free",h:6,c:1,n:"Nine chapters of notebooks with exercises."},
{t:"Prompt engineering overview",u:"https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview",s:"Anthropic docs",k:"Free",h:2,c:1},
{t:"Structured outputs guide",u:"https://developers.openai.com/api/docs/guides/structured-outputs",s:"OpenAI docs",k:"Free",h:2,c:1},
{t:"OpenAI Cookbook",u:"https://developers.openai.com/cookbook",s:"OpenAI",k:"Free",h:3,c:1,n:"Browse examples for function calling, structured outputs and evals."},
{t:"Claude cookbooks",u:"https://github.com/anthropics/claude-cookbooks",s:"Anthropic",k:"Free",h:3,c:1,n:"Extraction, tool use, PDFs, caching, sub-agents."},
{t:"Gemini API docs",u:"https://aistudio.google.com/docs",s:"Google",k:"Free",h:2,c:1,n:"Pair with the Gemini cookbook on GitHub."},
{t:"Instructor",u:"https://python.useinstructor.com/",s:"Jason Liu and contributors",k:"Free",h:2,c:1,n:"Pydantic-typed outputs with retries, across providers."},
{t:"Prompt caching",u:"https://platform.claude.com/docs/en/build-with-claude/prompt-caching",s:"Anthropic docs",k:"Free",h:1,c:1},
{t:"Gemini API cookbook",u:"https://github.com/google-gemini/cookbook",s:"Google",k:"Free",h:2,c:0},
{t:"ChatGPT Prompt Engineering for Developers",u:"https://www.deeplearning.ai/courses/chatgpt-prompt-eng",s:"DeepLearning.AI with OpenAI",k:"Free",h:1.5,c:0,n:"Optional, older but a quick first pass."}],
xh:10,
ex:["Run the same summarize-and-classify task on Claude, GPT and Gemini; log latency, tokens and cost","Build a streaming chat endpoint in FastAPI with a minimal HTML front end","Extract fields from 20 messy invoices, receipts or CVs into Pydantic models, with validation and retry","Measure prompt-caching savings on a long system prompt"],
proj:{t:"DocParse",h:20,d:"A document-to-JSON service: upload a PDF or image, get typed JSON with the source text for each field. Two providers behind one interface. You'll grade it in Course 4.",a:["Schema-valid output on 99%+ of a 50-document test set","Retries, timeouts and a fallback provider","Cost and latency logged per request","README with a cost and latency table across models"]},
exit:["Get schema-valid JSON reliably and explain how","Say when to use prompt caching and when to use batch","Estimate the monthly cost of 10,000 requests a day","Pick a model tier for a task and defend it"]},

{id:"p4",s:"Evals",t:"Evals and observability",
goal:"Measure quality systematically so every change is a decision backed by data, not vibes.",
why:"Evals are the skill that most separates strong AI engineers from hobbyists. They're central to take-homes and system design rounds, and they make every later course faster.",
topics:["The eval-driven loop: analyze, measure, improve","Error analysis: read 100 traces, label failures, group them into a taxonomy","Golden datasets: real data, synthetic data along chosen dimensions, edge cases","Code-based checks: assertions, regex, schema checks, exact match, execution tests","LLM-as-judge: binary pass/fail criteria, judge prompts, calibrating against human labels, known biases","Pairwise comparisons, and why 1–10 scores mislead","Offline versus online evals, regression tests in CI, A/B tests","Tracing and observability: spans, OpenTelemetry, Langfuse, LangSmith, Braintrust, Phoenix","Agent evals: transcripts, task success, tool-call correctness (more in Course 6)","Statistics: sample sizes, confidence intervals, run-to-run variance"],
res:[
{t:"Your AI Product Needs Evals",u:"https://hamel.dev/blog/posts/evals/",s:"Hamel Husain",k:"Free",h:1,c:1},
{t:"LLM Evals FAQ",u:"https://hamel.dev/blog/posts/evals-faq/",s:"Hamel Husain & Shreya Shankar",k:"Free",h:3,c:1,n:"Answers almost every practical evals question."},
{t:"Using LLM-as-a-judge",u:"https://hamel.dev/blog/posts/llm-judge/",s:"Hamel Husain",k:"Free",h:1.5,c:1},
{t:"Demystifying evals for AI agents",u:"https://www.anthropic.com/research/demystifying-evals-for-ai-agents",s:"Anthropic Engineering, Jan 2026",k:"Free",h:1,c:1},
{t:"Create strong empirical evaluations",u:"https://platform.claude.com/docs/en/test-and-evaluate/develop-tests",s:"Anthropic docs",k:"Free",h:1,c:1},
{t:"Prompt evaluations course",u:"https://github.com/anthropics/courses",s:"Anthropic",k:"Free",h:5,c:1,n:"Notebooks covering code-graded and model-graded evals."},
{t:"Task-specific LLM evals that do and don't work",u:"https://eugeneyan.com/writing/evals/",s:"Eugene Yan",k:"Free",h:1.5,c:1},
{t:"Evaluation best practices",u:"https://developers.openai.com/api/docs/guides/evaluation-best-practices",s:"OpenAI docs",k:"Free",h:1,c:1},
{t:"AI Engineering, chapters 3–4",u:"https://www.oreilly.com/library/view/ai-engineering/9781098166298/",s:"Chip Huyen, O'Reilly",k:"Paid",h:8,c:1,n:"If you buy one book, make it this one: you'll use it in five courses."},
{t:"promptfoo",u:"https://www.promptfoo.dev/docs/intro/",s:"promptfoo",k:"Free",h:2,c:1,n:"Open-source eval and red-teaming runner that fits CI."},
{t:"Langfuse",u:"https://langfuse.com/docs",s:"Langfuse",k:"Free",h:2,c:1,n:"Open-source tracing, datasets and evals. Self-host or use the free cloud tier."},
{t:"Google × Kaggle AI Evaluation Intensive",u:"https://www.kaggle.com/competitions/5-day-ai-evaluation-intensive-course-with-google/overview",s:"Google and Kaggle, live 25–29 Jan 2027",k:"Free",h:10,c:0,n:"Optional. Built for people who have shipped an agent; join live or do it later."},
{t:"AI Evals for Engineers & PMs",u:"https://maven.com/parlance-labs/evals",s:"Hamel Husain & Shreya Shankar, Maven",k:"Paid",h:30,c:0,n:"Optional premium cohort; next run starts 30 Jan 2027."},
{t:"Inspect",u:"https://inspect.aisi.org.uk/",s:"UK AI Security Institute",k:"Free",h:3,c:0,n:"Optional. A rigorous open-source eval framework."}],
xh:8,
ex:["Hand-label 100 DocParse outputs as pass or fail with a reason; build a failure taxonomy","Write five code-based checks for the most common failures","Write an LLM judge for one subjective criterion; reach 90%+ agreement with your labels on both passes and fails","Add tracing with Langfuse and find your slowest step"],
proj:{t:"EvalKit for DocParse",h:14,d:"A full eval suite for your Course 3 project, gating every change in CI.",a:["Golden dataset of 100+ cases including edge cases","Code checks plus a judge calibrated against your labels","GitHub Actions job that fails a PR when quality drops","Report comparing three models on quality, cost and latency","Write-up: what error analysis taught you"]},
exit:["Design an eval for any LLM feature: data, labels, metrics, judge validation, CI","Explain why you'd trust or distrust an LLM judge, with numbers","Tell when an improvement is real and when it's noise"]},

{id:"p5",s:"RAG",t:"RAG: retrieval-augmented generation",
goal:"Build retrieval systems that find the right context, cite their sources, and are measured end to end.",
why:"Most enterprise AI products are RAG under the hood, and “design a RAG system” is one of the most common interview prompts.",
topics:["When to use RAG, long context, fine-tuning or tools","Ingestion: parsing PDFs, HTML and tables (Docling, Unstructured, LlamaParse), cleaning, metadata","Chunking: fixed, recursive, structure-aware, semantic; size and overlap trade-offs; parent-child chunks","Embeddings: choosing a model (MTEB), dimensions, Matryoshka truncation, multilingual, cost","Vector search: HNSW, IVF and PQ indexes, recall versus latency, filtering; pgvector versus Qdrant, Pinecone, Weaviate, LanceDB","Lexical search with BM25, and why it still wins on IDs, names and codes","Hybrid search with reciprocal rank fusion; rerankers (cross-encoders, Cohere Rerank, LLM rerankers)","Query handling: rewriting, multi-query, HyDE, decomposition, routing, metadata filters","Contextual retrieval: adding document context to each chunk before indexing","Generation: grounding prompts, citations, saying “I don't know”, lost-in-the-middle","RAG evals: recall@k, MRR, nDCG for retrieval; faithfulness, relevance and correctness for answers","Advanced: agentic RAG, GraphRAG, multimodal RAG (ColPali), late interaction (ColBERT), text-to-SQL","Production: incremental indexing, deduplication, per-user access control, freshness, caching, multi-tenancy"],
res:[
{t:"LLM Zoomcamp",u:"https://github.com/DataTalksClub/llm-zoomcamp",s:"DataTalks.Club",k:"Free",h:25,c:1,n:"Do the RAG, vector search, evaluation and monitoring modules with their homework. Self-paced any time."},
{t:"Introducing Contextual Retrieval",u:"https://www.anthropic.com/research/contextual-retrieval",s:"Anthropic",k:"Free",h:1,c:1,n:"Contextual embeddings plus BM25 plus reranking, with measured gains."},
{t:"Pinecone Learn",u:"https://www.pinecone.io/learn/",s:"Pinecone",k:"Free",h:5,c:1,n:"The clearest articles on vector indexes, hybrid search and rerankers."},
{t:"Systematically Improving Your RAG",u:"https://jxnl.co/writing/2024/05/22/systematically-improving-your-rag/",s:"Jason Liu",k:"Free",h:4,c:1,n:"Synthetic evals, query segmentation and feedback loops. Then browse his other RAG posts."},
{t:"AI Engineering, chapter 6",u:"https://www.oreilly.com/library/view/ai-engineering/9781098166298/",s:"Chip Huyen",k:"Paid",h:4,c:1,n:"RAG and agents."},
{t:"Sentence Transformers",u:"https://sbert.net/",s:"SBERT docs",k:"Free",h:2,c:1,n:"Embeddings, cross-encoders and fine-tuning them."},
{t:"MTEB leaderboard",u:"https://huggingface.co/spaces/mteb/leaderboard",s:"Hugging Face",k:"Free",h:0.5,c:1,n:"Compare embedding models, then test the top few on your own data."},
{t:"pgvector",u:"https://github.com/pgvector/pgvector",s:"pgvector",k:"Free",h:1,c:1,n:"Vector search inside Postgres: often all you need."},
{t:"Qdrant documentation",u:"https://qdrant.tech/documentation/",s:"Qdrant",k:"Free",h:2,c:1,n:"Hybrid queries, filtering and multi-tenancy."},
{t:"Ragas",u:"https://docs.ragas.io/",s:"Ragas",k:"Free",h:2,c:1,n:"RAG metrics. Validate them against your own labels."},
{t:"Retrieval Augmented Generation course",u:"https://www.coursera.org/learn/retrieval-augmented-generation-rag",s:"DeepLearning.AI on Coursera",k:"Freemium",h:15,c:0,n:"Optional, a structured alternative to the Zoomcamp."},
{t:"GraphRAG",u:"https://microsoft.github.io/graphrag/",s:"Microsoft",k:"Free",h:3,c:0,n:"Optional. Knowledge-graph RAG for global questions."},
{t:"Lost in the Middle",u:"https://arxiv.org/abs/2307.03172",s:"Liu et al., 2023",k:"Free",h:1,c:0,n:"Optional paper on where models miss context."}],
xh:12,
ex:["Implement BM25, dense retrieval and reciprocal rank fusion from scratch on a small corpus","Chunking ablation: three strategies × two sizes, scored by recall@5","Add a cross-encoder reranker and measure the lift","Implement contextual retrieval and measure the lift","Generate 100 synthetic question-answer pairs and hand-filter the bad ones"],
proj:{t:"Ask-the-Docs",h:30,d:"Production-grade RAG over a real public corpus: a large open-source project's docs, company filings or your country's laws. Your flagship portfolio piece.",a:["Ingestion pipeline with incremental updates","Hybrid search plus reranking","Answers with clickable citations, and “I don't know” when unsupported","Eval suite: recall@k, MRR and faithfulness","Ablation table in the README showing what each component adds","Streaming UI, deployed. Stretch: per-user access filters, tables and images"]},
exit:["Whiteboard a RAG system end to end and justify each part with a measurement","Debug “the answer is wrong” by separating retrieval from generation","Explain hybrid search, reranking and contextual retrieval, and when each helps"]},

{id:"p6",s:"Agents and MCP",t:"Agents, tools and MCP",
goal:"Build agents that use tools reliably, know when not to build one, and evaluate multi-step behaviour.",
why:"Agents are where the field is moving fastest. Hiring managers want people who make them dependable, not people who demo them once.",
topics:["Tool use: schemas, tool choice, parallel calls, handling tool errors","The agent loop: model, tool, observation, repeat; stopping conditions, step and token budgets","Workflows versus agents: prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer","Designing tools for models: names, descriptions, concise outputs, errors that guide","Context engineering for long-running agents: compaction, structured notes, just-in-time retrieval, sub-agents","Memory: short-term, long-term, episodic and semantic","Model Context Protocol: hosts, clients, servers; tools, resources, prompts; stdio and HTTP transports; auth","Agent skills: packaged instructions and scripts loaded on demand","Code execution sandboxes; computer-use and browser agents","Multi-agent systems: when they help and what they cost","Human in the loop: approvals, interrupts, durable and resumable runs","Agent security: prompt injection through tools, the lethal trifecta, least privilege","Agent evals: task success, trajectories, cost per task, pass@k versus pass^k; SWE-bench, τ-bench","Frameworks, after building from scratch: Claude Agent SDK, OpenAI Agents SDK, LangGraph, Google ADK, Pydantic AI"],
res:[
{t:"Building effective agents",u:"https://www.anthropic.com/research/building-effective-agents",s:"Anthropic",k:"Free",h:1,c:1,n:"The workflow patterns and when to use an agent at all."},
{t:"Effective context engineering for AI agents",u:"https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",s:"Anthropic",k:"Free",h:1,c:1},
{t:"Writing effective tools for agents",u:"https://www.anthropic.com/research/writing-tools-for-agents",s:"Anthropic",k:"Free",h:1,c:1},
{t:"How we built our multi-agent research system",u:"https://www.anthropic.com/research/multi-agent-research-system",s:"Anthropic",k:"Free",h:1,c:1},
{t:"Effective harnesses for long-running agents",u:"https://www.anthropic.com/research/effective-harnesses-for-long-running-agents",s:"Anthropic",k:"Free",h:0.5,c:1},
{t:"Anthropic Academy: MCP and agent skills courses",u:"https://anthropic.skilljar.com/",s:"Anthropic",k:"Free",h:5,c:1,n:"Introduction to MCP, MCP Advanced Topics and Introduction to Agent Skills."},
{t:"Model Context Protocol docs and spec",u:"https://modelcontextprotocol.io/",s:"MCP project",k:"Free",h:4,c:1},
{t:"AI Agents Course",u:"https://huggingface.co/learn/agents-course",s:"Hugging Face",k:"Free",h:20,c:1,n:"Hands-on units across frameworks, with a certificate."},
{t:"A practical guide to building agents",u:"https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf",s:"OpenAI (PDF)",k:"Free",h:1.5,c:1},
{t:"Claude Agent SDK",u:"https://code.claude.com/docs/en/agent-sdk/overview",s:"Anthropic docs",k:"Free",h:3,c:1,n:"The harness behind Claude Code, as a library."},
{t:"The lethal trifecta for AI agents",u:"https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/",s:"Simon Willison",k:"Free",h:0.5,c:1},
{t:"Agents",u:"https://huyenchip.com/2025/01/07/agents.html",s:"Chip Huyen",k:"Free",h:1.5,c:1},
{t:"OpenAI Agents SDK",u:"https://openai.github.io/openai-agents-python/",s:"OpenAI",k:"Free",h:2,c:0},
{t:"Introduction to LangGraph",u:"https://academy.langchain.com/courses/intro-to-langgraph",s:"LangChain Academy",k:"Free",h:8,c:0,n:"Optional, if your target companies use LangGraph."},
{t:"Agentic AI",u:"https://www.deeplearning.ai/courses/agentic-ai/",s:"Andrew Ng, DeepLearning.AI",k:"Freemium",h:8,c:0},
{t:"MCP: Build Rich-Context AI Apps with Anthropic",u:"https://www.deeplearning.ai/courses/mcp-build-rich-context-ai-apps-with-anthropic",s:"DeepLearning.AI",k:"Free",h:2,c:0},
{t:"Google × Kaggle AI Agents Intensive",u:"https://www.kaggle.com/learn-guide/5-day-agents",s:"Google and Kaggle",k:"Free",h:10,c:0,n:"Optional. Whitepapers and codelabs, now a self-paced Kaggle Learn guide."},
{t:"LLM Powered Autonomous Agents",u:"https://lilianweng.github.io/posts/2023-06-23-agent/",s:"Lilian Weng",k:"Free",h:1,c:0,n:"Optional classic overview."}],
xh:16,
ex:["Write an agent loop from scratch in under 200 lines, no framework, with web search, a Python sandbox and file reading","Implement each of the five workflow patterns once","Write an MCP server for an API you use and connect it to Claude Code or Claude Desktop","Attack your own agent with a prompt-injection document, then defend it","Rebuild your loop in one framework and write down what it gave and cost you"],
proj:{t:"Ops agent with your own MCP server",h:35,d:"A domain agent, for example a support agent that reads tickets, queries Ask-the-Docs through your MCP server and drafts replies that a human approves; or an analyst agent that writes and runs read-only SQL.",a:["Tools exposed through your own MCP server","Step and token budgets; human approval before side effects","Tracing for every run","Eval set of 30+ tasks: success rate, cost per task, pass^3 reliability","Write-up of failure modes and fixes"]},
exit:["Explain when a workflow beats an agent","Design tools a model uses correctly on the first try","Build an MCP server from scratch","Explain how you'd measure an agent's reliability and defend it against injection"]},

{id:"p7",s:"Production",t:"Production and LLMOps",
goal:"Turn prototypes into reliable, secure, cost-controlled products that real users depend on.",
why:"Shipping separates engineers from tinkerers. Latency, cost, security and monitoring are what you'll be accountable for on the job.",
topics:["Architecture of an LLM app: gateway, orchestration, retrieval, model layer, cache, evals, monitoring","Latency: streaming, time to first token, parallel calls, smaller models, caching","Cost: token budgets, prompt caching, batch jobs, routing and cascades, semantic caching, distillation","Reliability: retries, timeouts, circuit breakers, provider fallbacks, idempotency, queues, per-user rate limits","LLM gateways (LiteLLM, OpenRouter) and a multi-provider strategy","Deployment: containers versus serverless; Modal, Fly.io, Render, Cloud Run; secrets management","Production observability: traces, user feedback, online evals, drift, dashboards and alerts","Versioned prompts, eval-gated CI/CD, feature flags, A/B tests","Security: OWASP Top 10 for LLM apps, direct and indirect prompt injection, data exfiltration, output handling, PII redaction, guardrails","Privacy and compliance basics: data retention, GDPR, EU AI Act","Front ends for AI: streaming UX and generative UI with the Vercel AI SDK; Streamlit or Gradio for demos"],
res:[
{t:"What We've Learned From A Year of Building with LLMs",u:"https://applied-llms.org/",s:"Yan, Bischof, Frye, Husain, Liu, Shankar",k:"Free",h:3,c:1,n:"Tactical, operational and strategic lessons from practitioners."},
{t:"AI Engineering, chapter 9",u:"https://www.oreilly.com/library/view/ai-engineering/9781098166298/",s:"Chip Huyen",k:"Paid",h:4,c:1,n:"Inference optimization."},
{t:"Patterns for building LLM-based systems",u:"https://eugeneyan.com/writing/llm-patterns/",s:"Eugene Yan",k:"Free",h:2,c:1},
{t:"OWASP Top 10 for LLM Applications",u:"https://genai.owasp.org/llm-top-10/",s:"OWASP",k:"Free",h:2,c:1},
{t:"Prompt injection series",u:"https://simonwillison.net/tags/prompt-injection/",s:"Simon Willison",k:"Free",h:2,c:1},
{t:"Agent Breaker (formerly Gandalf)",u:"https://play.lakera.ai/agent-breaker",s:"Lakera",k:"Free",h:1,c:1,n:"A game that teaches prompt injection by making you do it."},
{t:"Mitigate jailbreaks and prompt injections",u:"https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks",s:"Anthropic docs",k:"Free",h:1,c:1},
{t:"LiteLLM",u:"https://docs.litellm.ai/",s:"BerriAI",k:"Free",h:1,c:1,n:"One interface and gateway for 100+ providers."},
{t:"A field guide to rapidly improving AI products",u:"https://hamel.dev/blog/posts/field-guide/",s:"Hamel Husain",k:"Free",h:1,c:1},
{t:"LLM Engineer's Handbook",u:"https://www.packtpub.com/en-us/product/llm-engineers-handbook-9781836200079",s:"Iusztin & Labonne, Packt",k:"Paid",h:15,c:0,n:"Optional. An end-to-end LLMOps project in book form."},
{t:"AI SDK",u:"https://ai-sdk.dev/docs",s:"Vercel",k:"Free",h:4,c:0,n:"Optional. TypeScript toolkit for streaming AI UIs."},
{t:"LLM Bootcamp",u:"https://fullstackdeeplearning.com/llm-bootcamp/",s:"Full Stack Deep Learning",k:"Free",h:8,c:0,n:"Optional. From 2023 but still strong on UX and LLMOps."}],
xh:12,
ex:["Add per-user rate limits and token budgets","Implement provider fallback with a circuit breaker","Add a semantic cache and measure its hit rate and wrong-hit rate","Load test with Locust or k6 and record p50 and p95 latency","Break a few levels of Lakera's Agent Breaker, then run a promptfoo red-team scan on your RAG"],
proj:{t:"Production hardening",h:30,d:"Take Ask-the-Docs or your agent to production grade, and get real people using it.",a:["Auth, rate limits and a streaming UI","Tracing plus a dashboard for latency, cost per request, errors and feedback","Eval-gated CI/CD","Guardrails: PII redaction and injection detection","Cost report, runbook and a one-page architecture diagram","5–10 real users and a summary of their feedback"]},
exit:["Name five levers to halve cost and cut latency by a third, and how you'd verify quality held","Explain indirect prompt injection and three mitigations","Describe what you'd monitor for an LLM feature and what would page you"]},

{id:"p8",s:"Fine-tuning",t:"Fine-tuning, open models and inference",
goal:"Know when changing weights beats prompting, and fine-tune, evaluate and serve an open model.",
why:"Not every role needs it on day one, which is why the fast track postpones it. But it rounds you out, and “when would you fine-tune?” is a classic interview question.",
topics:["Decision ladder: prompting, then RAG, then fine-tuning; what fine-tuning fixes (format, style, cost via smaller models) and what it doesn't (new facts)","Data: curation, synthetic generation, deduplication, decontamination; quality over quantity","Supervised fine-tuning, LoRA and QLoRA; the hyperparameters that matter","Preference tuning (DPO) and reinforcement fine-tuning (GRPO, graders): concepts and when to use them","Distillation from a large teacher to a small student","Fine-tuning embedding models and rerankers for your domain","Open-weight model families, licences, and benchmarks versus your own evals","Running locally: Ollama, llama.cpp, LM Studio; quantization (GGUF, AWQ, GPTQ)","Serving: vLLM, SGLang, TGI; continuous batching, paged attention, throughput versus latency","GPU memory math: weights plus KV cache","Managed fine-tuning: Vertex AI, Together, Fireworks"],
res:[
{t:"Hugging Face LLM Course, fine-tuning chapters",u:"https://huggingface.co/learn/llm-course",s:"Hugging Face",k:"Free",h:8,c:1,n:"Fine-tuning, and the newer chapters on preference and reasoning tuning."},
{t:"smol course",u:"https://github.com/huggingface/smol-course",s:"Hugging Face",k:"Free",h:10,c:1,n:"Practical alignment and fine-tuning of small models on modest hardware."},
{t:"Unsloth docs and notebooks",u:"https://unsloth.ai/docs",s:"Unsloth",k:"Free",h:3,c:1,n:"Fast LoRA fine-tuning on free Colab and Kaggle GPUs."},
{t:"LLM Course",u:"https://github.com/mlabonne/llm-course",s:"Maxime Labonne",k:"Free",h:5,c:1,n:"Roadmap plus notebooks for fine-tuning, merging and quantization."},
{t:"AI Engineering, chapters 7–8",u:"https://www.oreilly.com/library/view/ai-engineering/9781098166298/",s:"Chip Huyen",k:"Paid",h:6,c:1,n:"Fine-tuning and dataset engineering."},
{t:"Post-training of LLMs",u:"https://www.deeplearning.ai/courses/post-training-of-llms",s:"DeepLearning.AI",k:"Free",h:2,c:1,n:"SFT, DPO and online RL, side by side."},
{t:"vLLM documentation",u:"https://docs.vllm.ai/",s:"vLLM",k:"Free",h:2,c:1},
{t:"Ollama",u:"https://ollama.com/",s:"Ollama",k:"Free",h:1,c:1},
{t:"Finetuning Large Language Models",u:"https://www.deeplearning.ai/courses/finetuning-large-language-models",s:"DeepLearning.AI",k:"Free",h:1,c:0},
{t:"Fine-tuning guide",u:"https://developers.openai.com/api/docs/guides/model-optimization",s:"OpenAI docs",k:"Free",h:1,c:0,n:"The eval-first workflow applies anywhere. OpenAI closed its own fine-tuning to new jobs on 15 December 2026."},
{t:"Ahead of AI",u:"https://magazine.sebastianraschka.com/",s:"Sebastian Raschka",k:"Free",h:3,c:0,n:"Optional. Clear write-ups of new training methods."}],
xh:8,
ex:["Run three open models locally with Ollama and score them on your eval set","Work out GPU memory for 8B and 70B models at 16-bit and 4-bit with a 32k context","Fine-tune an embedding model on your RAG corpus and measure the recall@5 lift"],
proj:{t:"Small model, big win",h:20,d:"Fine-tune a small open model (1–8B, LoRA with Unsloth on a free GPU) for one narrow task from earlier projects, using data distilled from a frontier model.",a:["Compared with the prompted frontier model on quality, latency and cost using your eval harness","Served with vLLM or Ollama behind your API","Model card published on Hugging Face","Honest write-up, including if the fine-tune lost"]},
exit:["Explain LoRA and when fine-tuning is the wrong answer","Estimate GPU memory for a model and context length","Explain what continuous batching does for throughput"]},

{id:"p9",s:"System design",t:"AI system design",
goal:"Design end-to-end GenAI systems under constraints and explain the trade-offs out loud in 45 minutes.",
why:"System design rounds often decide your level and the offer. It's a performance skill: you need reps, not just reading. Start applying for jobs when this course begins.",
topics:["Classic fundamentals: load balancers, caching, queues, SQL versus NoSQL, sharding, replication, consistency, rate limiting","Back-of-envelope estimates for AI: requests per second, tokens per request and per day, monthly cost, GPU count, latency budget per component","The GenAI design framework (see the system design section below)","Patterns: RAG pipelines, agent architectures, guardrail layers, caches, routing and cascades, batch pipelines, human review queues","Build versus buy; API versus self-hosted; multi-tenancy; privacy and access control","Case studies: enterprise search, support agents, coding assistants, meeting summaries, text-to-SQL, document pipelines, voice agents, inference batching","Reading real engineering blogs and postmortems"],
res:[
{t:"Generative AI System Design Interview",u:"https://bytebytego.com/courses/genai-system-design-interview/introduction-and-overview",s:"Ali Aminian & Hao Sheng, ByteByteGo",k:"Paid",h:15,c:1,n:"Worked GenAI designs in interview format. ByteByteGo also has the classic System Design Interview."},
{t:"System Design Primer",u:"https://github.com/donnemartin/system-design-primer",s:"Donne Martin",k:"Free",h:10,c:1,n:"Classic fundamentals with practice problems."},
{t:"AI Engineering, chapter 10",u:"https://www.oreilly.com/library/view/ai-engineering/9781098166298/",s:"Chip Huyen",k:"Paid",h:4,c:1,n:"AI engineering architecture and user feedback."},
{t:"ML and LLM system design case studies",u:"https://www.evidentlyai.com/ml-system-design",s:"Evidently AI",k:"Free",h:6,c:1,n:"Hundreds of real company write-ups. Read 15 LLM ones."},
{t:"Musings on building a generative AI product",u:"https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product",s:"LinkedIn Engineering",k:"Free",h:0.5,c:1},
{t:"System design in a hurry",u:"https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction",s:"Hello Interview",k:"Free",h:6,c:1,n:"The interview delivery framework, with common patterns."},
{t:"Designing Data-Intensive Applications",u:"https://dataintensive.net/",s:"Martin Kleppmann",k:"Paid",h:25,c:0,n:"Optional deep foundation for senior roles."},
{t:"Designing Machine Learning Systems",u:"https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/",s:"Chip Huyen",k:"Paid",h:12,c:0,n:"Optional, for ML-heavy roles."},
{t:"Aced (formerly Exponent)",u:"https://www.aced.io/",s:"Aced",k:"Paid",h:5,c:0,n:"Optional. Mock interviews and AI system design videos."}],
xh:20,
ex:["Write ten one-page designs from the practice prompts, each timed at 45 minutes with a diagram","Do three full cost and capacity estimates","Record yourself explaining one design, watch it and note three fixes"],
proj:{t:"Design doc for your flagship",h:4,d:"Write the design doc for Ask-the-Docs or your agent as if for a senior review.",a:["Requirements and SLOs","Architecture diagram","Cost model","Eval plan","Risks and failure modes"]},
exit:["Given any GenAI prompt, produce in 45 minutes: requirements, numbers, a diagram, choices with trade-offs, an eval plan, failure modes and monitoring","Estimate the cost of a design within a factor of two"]},

{id:"p10",s:"Interviews",t:"Portfolio, interviews and the job hunt",
goal:"Turn your skills into offers: a portfolio that proves them, and rehearsed performance in every round.",
why:"Projects get you interviews; practice gets you offers. Keep applying while you finish this course.",
topics:["Coding: arrays, hashing, two pointers, BFS and DFS, heaps at LeetCode easy and medium; practical coding with tests","LLM fundamentals review, using the question bank","Take-home strategy: scoping, evals, README with trade-offs, timeboxing","Project deep dives: context, decisions, numbers, what you'd change","Behavioral: eight STAR stories covering ownership, ambiguity, conflict and failure","Portfolio: three flagship projects with demos, eval tables and diagrams; blog posts; one open-source contribution","Job search: AI-native startups, product companies adding AI, consultancies, forward-deployed roles; referrals over cold applications","Negotiation basics"],
res:[
{t:"NeetCode roadmap",u:"https://neetcode.io/roadmap",s:"NeetCode",k:"Freemium",h:35,c:1,n:"Do the NeetCode 150 core patterns with video explanations."},
{t:"Tech Interview Handbook",u:"https://www.techinterviewhandbook.org/",s:"Yangshun Tay",k:"Free",h:4,c:1,n:"Resumes, behavioral prep and negotiation."},
{t:"Machine Learning Interviews",u:"https://huyenchip.com/ml-interviews-book/",s:"Chip Huyen",k:"Free",h:4,c:1},
{t:"AI engineer interview questions",u:"https://www.aced.io/blog/ai-engineer-interview-questions",s:"Aced (formerly Exponent)",k:"Free",h:1,c:1},
{t:"AI Engineer conference talks",u:"https://www.youtube.com/@aiDotEngineer",s:"AI Engineer on YouTube",k:"Free",h:4,c:1,n:"Watch talks from companies you apply to; cite them in interviews."},
{t:"interviewing.io",u:"https://interviewing.io/",s:"interviewing.io",k:"Paid",h:4,c:0,n:"Optional anonymous mock interviews with senior engineers."},
{t:"AI Engineering Reading List",u:"https://www.latent.space/p/2025-papers",s:"Latent Space",k:"Free",h:10,c:0,n:"Optional. The papers interviewers expect you to have heard of."}],
xh:25,
ex:["Do two timed take-homes from the practice briefs","Do six mock interviews: two coding, two system design, one LLM concepts, one behavioral","Write eight STAR stories with numbers","Answer every question in the bank out loud"],
proj:{t:"Portfolio polish",h:15,d:"Make it effortless for a recruiter to see what you can do in two minutes.",a:["Site or GitHub profile linking three flagship projects","Each with a two-minute demo video, eval table and architecture diagram","Three published blog posts from your projects","One merged open-source pull request"]},
exit:["Pass two mock interviews of each type","Have three flagship projects public with numbers","Have applications or referrals moving at five or more companies"]}
];

const qbRaw: { c: string; q: [string, string][] }[] = [

{c:"LLM fundamentals",q:[
["Walk me through what happens between sending a prompt and receiving the first token.","Tokenize, look up embeddings, run every transformer layer over the whole prompt in one parallel prefill pass that fills the KV cache, get logits, sample. Then decode one token at a time, reusing the cache. Time to first token is mostly prefill plus queueing and grows with prompt length; per-token speed is decode."],
["What does temperature do, and why can temperature 0 still vary?","It divides the logits before softmax: lower is sharper, 0 is greedy. Variation comes from batch-dependent floating-point maths on GPUs, mixture-of-experts routing and silent provider changes. So you evaluate over several runs, not one output."],
["Explain self-attention to a product manager, then to an engineer.","PM: each word looks at every other word to decide what matters for its meaning. Engineer: project to queries, keys and values; scores are QKᵀ/√d, softmax, weighted sum of V; several heads learn different relations; a causal mask in decoders; cost grows with the square of sequence length."],
["Pretraining, SFT, RLHF/DPO and RL with verifiable rewards: what does each add?","Pretraining on trillions of tokens gives knowledge and skills. SFT on demonstrations teaches instruction following and format. Preference tuning (RLHF, DPO) shapes helpful, harmless style. RL on checkable outcomes (maths, code tests) builds reasoning. Applied engineers mostly touch the last mile: prompts, LoRA, sometimes DPO or RFT."],
["Why do LLMs hallucinate, and how do you reduce it in a product?","They're trained to produce plausible continuations, have no built-in “I don't know”, and have gaps and cutoffs. Reduce it with retrieval and citations, permission to abstain, constrained outputs (schemas, enums), verification with tools or checks, faithfulness evals, and showing sources in the UI."],
["What are embeddings and how are they trained?","Dense vectors where similar meaning means nearby vectors, usually compared by cosine similarity. Trained contrastively on query, positive and negative pairs. Trade dimensions against cost; when the domain doesn't match, fine-tune or add BM25."],
["What is the KV cache and why does it matter for cost and latency?","It stores keys and values for earlier tokens so decoding doesn't recompute them. Its memory grows with context length, layers, heads and batch size, which caps concurrency on a GPU. Prompt caching reuses it across requests, which is why cached input tokens are cheaper."],
["When are reasoning models worth the extra latency and cost?","For multi-step maths, code, planning and messy analysis, not for extraction, classification or simple chat. Control the thinking budget or effort, measure the quality gain against latency per task, and route only hard requests to them."]]},
{c:"Prompting and context",q:[
["A prompt works 90% of the time. How do you get to 99%?","Read the failing 10% and group them. Fix the biggest group first: clearer instructions, examples of the edge cases, structured output with validation and retry, splitting into a chain, a verifier step, or a different model. Measure every change on a fixed eval set to catch regressions."],
["Zero-shot, few-shot or fine-tuning: when do you use each?","Start zero-shot. Add few-shot when format, style or edge cases matter, varying the examples so the model doesn't copy them. Fine-tune when you have hundreds of good examples, need a smaller model for latency or cost, or the prompt has grown unwieldy. Never fine-tune to add changing facts."],
["How do you guarantee valid JSON from an LLM?","Use native structured outputs or tool calling with a schema, validate with Pydantic, retry with the validation error in the prompt, keep schemas shallow, use enums, allow an explicit unknown value, and test the edge cases."],
["What is context engineering, and how is it different from prompt engineering?","Prompt engineering is wording one instruction; context engineering manages the whole token budget across a session: system prompt, tools, retrieved documents, history and memory. Techniques: just-in-time retrieval, compaction, structured notes, sub-agents with clean contexts, putting key information first or last."]]},
{c:"RAG",q:[
["Design a RAG pipeline for one million internal documents.","Ingestion with parsers, metadata, deduplication and permissions; a chunking strategy; embedding and BM25 indexes; hybrid retrieval with fusion; a reranker; a grounded prompt with citations. Plus incremental indexing, caching, permission filters at query time, evals for recall@k and faithfulness, and monitoring."],
["Retrieval quality is poor. How do you debug it?","Build a labelled set of queries and relevant documents and measure recall@k. Inspect the misses: parsing errors, bad chunk boundaries, vocabulary mismatch (add BM25), ambiguous queries (rewrite), wrong embedding model for the domain, wrong filters. Change one thing at a time and check the reranker's lift."],
["How do you choose chunk size?","Small chunks are precise but lose context; large ones keep context but blur embeddings and cost tokens. Prefer structure-aware chunks, parent-child retrieval (match small, return big) and contextual retrieval, and pick the size by measuring recall@k."],
["Why hybrid search, and how do you combine the results?","Dense search handles paraphrase; BM25 handles exact terms, IDs and rare names. Combine with reciprocal rank fusion, summing 1/(k + rank) across lists, or normalised weighted scores, then rerank the top 50 with a cross-encoder."],
["Bi-encoder or cross-encoder?","A bi-encoder embeds query and document separately: fast, precomputable, works with vector indexes. A cross-encoder reads the pair together: more accurate but slow, so use it only to rerank the top candidates."],
["How do you evaluate a RAG system end to end?","Separately. Retrieval: recall@k, MRR, nDCG against labelled chunks. Generation: faithfulness to the context, correctness against references, relevance, citation accuracy, using judges calibrated on human labels. Also latency, cost and abstention rate; online, thumbs and escalations."],
["Context windows are huge now. Is RAG dead?","No. Cost and latency scale with tokens, accuracy drops with distractors, corpora exceed any window, and permissions and freshness need retrieval anyway. Long context does help: retrieve fewer, bigger chunks or whole documents."],
["How do you handle document permissions in RAG?","Store access-control metadata on every chunk at ingestion and filter in the vector store at query time by the user's groups. Sync permission changes, never rely on the model to hide data, keep audit logs, and isolate tenants with separate namespaces or indexes."]]},
{c:"Agents and tools",q:[
["When would you not build an agent?","When the path is known. Use plain code or a fixed workflow such as a chain or a router. Agents add cost, latency and unpredictability; keep them for open-ended tasks where steps can't be hardcoded and mistakes can be caught."],
["Walk me through an agent loop and its failure modes.","The model picks a tool call, you execute it, append the result and repeat until an answer or a budget is hit. Failures: loops, wrong tools or arguments, context bloat, invented tool results, compounding errors, injection through tool output. Mitigate with budgets, good tool descriptions and errors, validation, compaction, approvals for side effects and tracing."],
["How do you design a good tool for an LLM?","Clear names and descriptions written for the model; a few high-level tools rather than one per endpoint; typed parameters with examples; concise outputs with pagination and readable identifiers; errors that say what to do next; idempotent where possible. Then evaluate on real tasks."],
["What is MCP and why does it matter?","An open protocol for connecting AI applications to tools, resources and prompts exposed by servers over stdio or HTTP. Write an integration once and use it from any client. Watch for auth, permissions, injection through tool descriptions and results, and trust in third-party servers."],
["One agent or several?","Several help with broad, parallel work such as research across many sources, and isolate context. They cost far more tokens and add coordination failures and harder debugging. Default to one agent with good tools; add sub-agents for clean, separable sub-tasks."],
["How do you evaluate an agent?","Task success against checkable end states, trajectory checks for the right tools and no forbidden actions, cost, latency and steps per task, reliability across repeated runs (pass^k), human review of transcripts and a regression suite in CI. Separate model mistakes from harness and tool bugs."],
["How do you defend an agent against prompt injection?","Treat all tool and retrieved content as data, never instructions. Never combine private data, untrusted content and a way to send data out in one agent. Use least-privilege tools, human confirmation for side effects, allow-lists for URLs, and red-teaming. Admit there's no complete fix."]]},
{c:"Evals and production",q:[
["How would you build evals for a support bot from scratch?","Collect real conversations, do error analysis to find failure modes, write binary pass/fail criteria per mode, build a dataset of real and synthetic edge cases, use code checks where possible and calibrated judges elsewhere, run them in CI and on sampled production traffic, and track resolution, escalation and satisfaction."],
["How do you know your LLM judge is trustworthy?","Have a domain expert label a sample, measure agreement separately on passes and fails, iterate the judge prompt with examples, prefer binary decisions to 1–10 scales, check position and length bias, keep a held-out set, and re-validate whenever the model changes."],
["Your p95 latency is 9 seconds. What do you do?","Trace where time goes: retrieval, time to first token, output length, tool calls. Then stream, shorten prompts and outputs, cache prompts, parallelise independent calls, use a faster model or route, cache frequent answers, precompute, cut agent steps, and add timeouts and fallbacks."],
["How would you cut LLM costs in half?","Measure cost per feature first. Then prompt caching, trimming context through better retrieval, shorter outputs, routing easy requests to small models, batch APIs for offline work, a semantic cache, distilling to a fine-tuned small model and per-user budgets. Check quality with evals after each step."],
["How do you ship prompt changes safely?","Version prompts in git, gate merges on the eval suite against a baseline, roll out behind a flag with a canary or shadow run, watch online metrics and keep rollback one click away. Treat model upgrades the same way."],
["What do you monitor for an LLM feature in production?","Latency (time to first token and total), errors and timeouts, cost and tokens per request and per user, refusal and abstention rates, guardrail triggers, online eval scores on sampled traces, user feedback, business KPIs and drift in inputs."],
["When would you fine-tune instead of prompting?","For a stable, narrow task with enough good data, when you need a smaller model for latency or cost, consistent format or style, or a prompt that has grown too long. Not for new facts. Always compare against a strong prompted baseline."],
["Estimate GPU memory to serve an 8B model with a 32k context.","Weights: 8B × 2 bytes at 16-bit is about 16 GB, or 4–5 GB at 4-bit. KV cache per token is 2 × layers × KV heads × head size × bytes; for a Llama-3-8B shape (32 layers, 8 KV heads, 128 dims) that's 128 KB, so 32k tokens is about 4 GB per sequence. A 24 GB card fits the weights and a few long sequences."]]},
{c:"Behavioral and projects",q:[
["Tell me about an LLM project you built end to end.","STAR with numbers: the problem and users, the architecture, the eval you built, the key iteration that error analysis revealed, the measured result in quality, latency or cost, and what you'd do differently."],
["Tell me about a time an AI feature failed or underperformed.","Show ownership: how you detected it (evals, monitoring), the root cause, the fix, and the process change that prevents it happening again."],
["How do you keep up with the field without drowning?","A small set of sources, a weekly time box, and testing new models on your own eval set instead of trusting benchmarks. Mention something you tested recently."],
["A stakeholder wants “an AI agent that does X” next month. How do you respond?","Clarify the job to be done and the success metric, propose the simplest version that could work (often a workflow), prototype with a small eval set, report quality honestly, and roll out with a human in the loop."],
["Why applied AI engineering, and why this company?","Connect your projects to their product. Show you've used their product or API, and name the first thing you'd evaluate or improve."]]}
];

// Interview questions added December 2026, appended to the end of each category so existing ids
// ("iq-<group>-<index>") keep pointing at the same questions.
const extraQuestions: Record<string, Question[]> = {
  "LLM fundamentals": [
    {
      "q": "How does working with a reasoning model differ from a standard chat model?",
      "a": "Give it the goal, constraints and success criteria rather than step-by-step instructions; hand-written chain-of-thought scaffolding often helps little or hurts. Control spend with the provider's effort or thinking-budget setting, and remember thinking tokens are billed as output and add latency even when they aren't shown. In tool loops, pass the returned thinking or reasoning items back unchanged as the API requires. Don't treat displayed reasoning as a faithful explanation; evaluate the final answers. Tune effort per route on your eval set: a newer model at low effort can match an older one at high effort for less."
    }
  ],
  "Prompting and context": [
    {
      "q": "Structured outputs guarantee a schema-valid response. What can still go wrong?",
      "a": "The JSON parses but the content can be wrong: invented values for required fields, a plausible enum picked when nothing fits, or a cut-off answer when max tokens is hit. Make fields nullable or add an explicit unknown value so the model isn't forced to guess, and put any reasoning or evidence fields before the answer fields, because generation runs left to right. Large, deeply nested or heavily constrained schemas can lower quality, so keep them flat and split hard extractions into steps. Check business rules in code (totals add up, dates in range) and measure field-level accuracy against a labelled set: schema validity is not correctness."
    }
  ],
  "RAG": [
    {
      "q": "What is agentic retrieval, and when does it beat a fixed retrieve-then-generate pipeline?",
      "a": "Instead of one retrieval step, the model gets search tools (vector search, keyword search, grep, SQL, file reads), decides what to query, reads the results and searches again until it has enough. It wins on multi-hop and comparison questions, vague queries that need reformulating, and code or structured corpora where exact search works well; coding agents mostly navigate with grep and file reads, not embeddings. It costs more tokens and latency and is less predictable, so keep a fixed pipeline for simple, high-volume lookups and route only hard queries to the agent. Evaluate the final answer and the search trajectory, and cap the number of steps."
    },
    {
      "q": "How do you choose an embedding model?",
      "a": "Use public leaderboards such as MTEB only to shortlist; scores are partly contaminated and rarely match your domain. Build a small labelled set of real queries and relevant chunks and compare recall@k for two or three candidates against a BM25 baseline. Weigh language coverage, maximum input length, dimensions and storage cost (Matryoshka-style models let you truncate vectors), latency, price, and whether you must self-host for privacy. Switching later means re-embedding the whole corpus, so version the index and store the model name with every vector."
    }
  ],
  "Agents and tools": [
    {
      "q": "When would you build an MCP server instead of plain function calling, and how do you secure a remote one?",
      "a": "Plain function calling is enough when one application owns the tools. Build an MCP server when the same integration must work across several clients or teams, or when you expose a product to other people's agents. Remote servers use the Streamable HTTP transport with OAuth-based authorization: issue scoped, short-lived tokens per user, enforce permissions on the server, never pass the client's token through to downstream APIs, and validate every input. On the client side, allow-list and pin trusted servers, watch for tool descriptions that change or carry instructions (tool poisoning), require approval for destructive tools, and log every call."
    },
    {
      "q": "How would you give an agent memory across sessions?",
      "a": "Separate working context from long-term memory. Within a session, manage context with compaction, clearing old tool results and sub-agents with clean contexts. Across sessions, store explicit memories (preferences, learned facts, task notes) in files or a database that the agent reads and writes through tools, and retrieve the relevant ones at the start of a task instead of loading everything. Define a write policy, deduplicate and expire stale entries, and isolate memory per user, because it is a privacy and prompt-injection surface. Evaluate it on returning-user scenarios: does it raise task success, and does it ever surface wrong or outdated facts?"
    }
  ],
  "Evals and production": [
    {
      "q": "How does prompt caching work, and when does it actually save money?",
      "a": "The provider reuses computation for an exact token prefix, so put tools, the system prompt and fixed documents first and per-request content (timestamps, the user question) last; one changed byte, a reordered tool list or a model switch invalidates everything after it. On Anthropic you mark cache breakpoints and pay a write premium (1.25× base input for a 5-minute TTL, 2× for 1 hour), then reads cost about 0.1× or less; OpenAI and Gemini cache long prefixes automatically at a discount with no write fee. With a 5-minute TTL, two requests on the same prefix already break even. Prefixes below a model-specific minimum length don't cache, so verify hits with the cached-token fields in the usage response and track hit rate as a cost metric. It also cuts time to first token on long prompts."
    },
    {
      "q": "How do you generate synthetic test data for evals without fooling yourself?",
      "a": "Start from real traffic and error analysis so you know which failure modes matter. Define dimensions (for example persona, intent, difficulty, edge case), sample combinations, then have an LLM write realistic inputs for each; generate inputs, not expected answers. Review a sample by hand, drop unrealistic cases and check diversity so you don't end up with a hundred paraphrases of one case. Label synthetic and real examples separately, report scores on both, and replace synthetic cases with real failures as production data arrives."
    },
    {
      "q": "What guardrails would you put around an LLM feature, and where?",
      "a": "Input: rate and size limits, PII redaction, moderation, and an injection or off-topic classifier. Output: schema validation, grounding or citation checks for factual claims, PII and secret-leak detection, and a policy classifier for regulated content. Actions: least-privilege tools, allow-lists and human approval above a risk threshold. Run cheap checks in parallel with generation to limit latency, decide fail-open or fail-closed per check, and measure each guardrail's false-positive and false-negative rates on a labelled set, because an over-eager filter is a product bug too."
    }
  ],
  "Behavioral and projects": [
    {
      "q": "How do you use AI coding tools in your work, and how do you keep quality up?",
      "a": "Be specific: name the tools (for example Claude Code or Cursor) and what you delegate, such as scaffolding, tests, refactors and exploring unfamiliar code. Describe your controls: a written spec or plan first, small reviewable diffs, tests and type checks as the agent's feedback loop, and reading every line before it merges. Give one example where the tool was wrong and how you caught it. Interviewers want to see that you move faster without giving up ownership, and that you can still write and explain the core logic yourself."
    }
  ]
};

export const questionBank: QuestionGroup[] = qbRaw.map((g) => ({
  category: g.c,
  questions: [...g.q.map(([q, a]) => ({ q, a })), ...(extraQuestions[g.c] ?? [])],
}));

export const framework: [string, number, string][] = [["Clarify requirements and constraints",5,"Users, scale, latency, accuracy tolerance, data, privacy, API or self-host"],["Success metrics and evals",4,"Offline evals, online metrics, business KPI"],["Back-of-envelope numbers",4,"Requests per second, tokens, cost, storage"],["High-level architecture",8,"Draw it; walk one request through"],["Data, retrieval and model choices",8,"Chunking, indexes, model tiers, routing"],["Deep dive on one or two hard parts",10,"Wherever the interviewer pushes"],["Failure modes, safety, guardrails",3,"Injection, hallucination, outages, abuse"],["Monitoring and iteration",3,"What you'd watch and improve first"]];
export const costExample: [string, number][] = [["Baseline",594000],["Plus prompt caching",351000],["Plus routing to a small model",210600]];
export const budget: [string, number][] = [["One core book (AI Engineering)",70],["Other optional books",150],["API credits, about $25 a month for a year",300],["GPU time beyond free tiers",50],["One premium cohort, optional",3000]];
export const studyWeek: [string, number, string][] = [["Mon",.1,"learn: videos, reading"],["Tue",.1,"build: exercises"],["Wed",.1,"learn"],["Thu",.1,"build"],["Fri",0,"rest"],["Sat",1/3,"project block"],["Sun",.2,"project"],["Sun eve",1/15,"review, log, question bank"]];
