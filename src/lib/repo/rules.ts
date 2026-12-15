/**
 * What the site looks for in a learner's repository, per project criterion ("p1-a0").
 * A criterion is met when all its checks pass. Order matches `proj.a` in src/data/raw.ts.
 *
 * These read code, documents, GitHub's own test results and public links. They never run the learner's
 * code, so `label` says what was looked for, not that the feature works.
 */
import { RepoContext, type Evidence, type Found } from "./context";
import { answers, hasModelCard, isPublicUrl, mergedPullElsewhere, readmeOf, type RepoSnapshot } from "./github";
import { tables, words } from "./context";

export interface Check {
  label: string;
  /** what to do when it isn't found */
  fix: string;
  find: (c: RepoContext) => Found | Promise<Found>;
}

const c = (label: string, fix: string, find: Check["find"]): Check => ({ label, fix, find });

const route = (verb: string) =>
  new RegExp(`@\\w+\\.${verb}\\(|\\b(app|router|api|server|r|route)\\.${verb}\\(|export\\s+(async\\s+)?function\\s+${verb.toUpperCase()}\\b|methods\\s*=\\s*\\[[^\\]]*["']${verb.toUpperCase()}`);

const PROVIDERS: [string, RegExp][] = [
  ["Anthropic", /\banthropic\b|claude-/i],
  ["OpenAI", /\bopenai\b|gpt-\d/i],
  ["Google", /google[.-]?gen(erative)?ai|google import genai|gemini-/i],
  ["Mistral", /\bmistralai\b|mistral-/i],
  ["Groq", /\bgroq\b/i],
  ["Cohere", /\bcohere\b/i],
  ["Bedrock", /bedrock/i],
  ["Ollama", /\bollama\b/i],
];

const STREAM = /text\/event-stream|StreamingResponse|EventSourceResponse|\bEventSource\b|getReader\(|streamText|useChat|st\.write_stream/;
const TRACE = /langfuse|langsmith|opentelemetry|\bphoenix\b|braintrust|logfire|start_(as_current_)?span|trace_id|\bweave\b|@traceable|@observe/i;
const QUALITY = /quality|accura|score|pass|success|f1|recall|faithful|correct|valid|win/i;
const COST = /cost|price|\$/i;
const LATENCY = /latency|p50|p95|seconds|speed|\btime\b|\bms\b/i;

const liveApp = c("The deployed app answers", "Put the live https link in the README (or the repository's Website field) and make sure the app is running.", async (r) => {
  for (const u of r.liveUrls()) if (await answers(u)) return { text: u, url: u };
  return null;
});

const testCi = [/pull_request/, /pytest|vitest|jest|run:[^\n]*\btests?\b/i];
const evalCi = [/pull_request/, /eval|bench|judge|quality/i];
const deployCi = [/eval/i, /deploy/i, /needs:/];

const external = (text: string) =>
  [...text.matchAll(/https?:\/\/[^\s)>\]"'`|]+/g)].map((m) => m[0].replace(/[.,;:]+$/, ""));

const ghLinks = (r: RepoContext) => {
  const own = `${r.snap.owner}/${r.snap.repo}`.toLowerCase();
  const seen = new Map<string, { owner: string; repo: string }>();
  for (const f of r.docFiles.concat(r.codeFiles))
    for (const m of f.text.matchAll(/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)/g)) {
      const repo = m[2].replace(/\.git$|\.$/, "");
      const key = `${m[1]}/${repo}`.toLowerCase();
      if (key !== own && m[1].toLowerCase() === r.snap.owner.toLowerCase()) seen.set(key, { owner: m[1], repo });
    }
  return [...seen.values()].slice(0, 8);
};

const flagships = async (r: RepoContext, ok: (readme: string) => boolean): Promise<Found> => {
  const got = (await Promise.all(ghLinks(r).map(async (x) => ((t) => (t && ok(t) ? x.repo : null))(await readmeOf(x.owner, x.repo))))).filter(Boolean);
  return got.length >= 3 ? { text: got.slice(0, 3).join(", ") } : null;
};

export const RULES: Record<string, Check[]> = {
  // Course 01: Notes API
  "p1-a0": [
    c("Create and read endpoints", "Add POST and GET routes for notes.", (r) => r.code(route("post")) && r.code(route("get"))),
    c("Update and delete endpoints", "Add PUT or PATCH, and DELETE routes.", (r) => (r.code(route("put")) ?? r.code(route("patch"))) && r.code(route("delete"))),
    c("Request validation with a schema", "Describe the request body with a Pydantic model (or Zod in TypeScript).", (r) => r.code(/\(BaseModel\)|\bz\.object\(|\(SQLModel|class-validator/)),
    c("201 for created and 404 for missing", "Return 201 when a note is created and 404 when the id doesn't exist.", (r) => r.code(/\b201\b|HTTP_201_CREATED/) && r.code(/\b404\b|HTTP_404_NOT_FOUND|notFound\(/)),
  ],
  "p1-a1": [
    c("At least 8 tests", "Write tests for each endpoint, including bad input and missing notes.", (r) => r.tests(8)),
    c("The build fails under 80% coverage", "Add --cov-fail-under=80 to your pytest command, or fail_under = 80 in the coverage settings.", (r) => r.config(/fail[-_]under["']?\s*[=: ]\s*["']?([89]\d|100)|\b(lines|statements)\b["']?\s*:\s*([89]\d|100)/)),
    c("Tests run on every pull request", "Add a GitHub Actions workflow with on: pull_request that runs your tests.", (r) => r.workflow(...testCi)),
    c("The latest run on GitHub passed", "Push to your main branch, with that workflow also running on push, and fix whatever fails.", (r) => r.green(...testCi)),
  ],
  "p1-a2": [
    c("Compose builds your app", "Add a compose.yaml with a service that has build: .", (r) => r.compose(/^\s+build:/m)),
    c("Compose starts Postgres", "Add a postgres service to the same file.", (r) => r.compose(/image:\s*["']?[\w./-]*(postgres|pgvector)/)),
    c("A Dockerfile", "Add the Dockerfile that compose builds.", (r) => r.dockerfile()),
    c("The README gives the one command", "Write “docker compose up” in the README's setup steps.", (r) => r.inReadme(/docker[ -]compose up/)),
  ],
  "p1-a3": [
    liveApp,
    c("Setup steps in the README", "Add a Setup or Getting started section with the commands to run.", (r) => {
      const f = r.readme;
      return f && /^#{1,4}.*(set ?up|getting started|how to|install|quick ?start|run(ning)? (it )?local|usage|development)/im.test(f.text) && /```|^\s{4}\S/m.test(f.text) ? r.at(f.path) : null;
    }),
  ],

  // Course 02: tiny GPT
  "p2-a0": [
    c("A training loop", "Commit the script or notebook that trains the model.", (r) => r.code(/\.backward\(\)/) && r.code(/optimi[sz]er\.step\(\)|opt\.step\(\)/)),
    c("Text generation by sampling", "Add the generate function that samples the next token.", (r) => r.code(/multinomial\(|def generate\b/)),
    c("A sample of the generated text", "Paste a few lines your model wrote into the README, under a heading such as Sample output.", (r) => r.writeup(/sample|generated|output|example/i, 5) ?? r.docs(/generated text|sample output/i)),
  ],
  "p2-a1": [
    c("Context length is a setting in the code", "Keep it in one variable, such as block_size.", (r) => r.code(/\b(block_size|context_length|context_size|ctx_len|max_seq_len|seq_len)\b/)),
    c("Your notes on changing it", "Train with two context lengths and write what changed, in a section named Context length (60 words or more, with both values).", (r) => r.writeup(/context|block.?size/i, 60, [/\d+[\s\S]*\d+/])),
  ],
  "p2-a2": [
    c("An explainer of attention in your own words", "Write 350 words or more on attention in the repo, covering queries, keys, values and softmax. If it's on your blog, keep a copy here.", (r) => r.writeup(/attention|explain|transformer/i, 350, [/quer(y|ies)/i, /\bkeys?\b/i, /\bvalues?\b/i, /softmax/i])),
    c("Your own diagram", "Add an image or a mermaid diagram to the explainer.", (r) => r.diagram(/attention|quer|key|value|diagram|softmax/i)),
  ],

  // Course 03: DocParse
  "p3-a0": [
    c("A test set of 50 or more documents", "Commit the labels as JSON, JSONL or CSV (or one file per document) in a folder such as evals/ or data/.", (r) => r.dataset(50)),
    c("Output checked against a schema", "Validate each reply with a Pydantic model or JSON schema.", (r) => r.code(/model_validate|\(BaseModel\)|json_schema|output_format|response_format|z\.object\(|jsonschema/)),
    c("A measured rate of 99% or more", "Report the result in the README, for example: Schema-valid: 99.5% (199 of 200).", (r) => r.docs(/(schema|valid)[^\n]{0,80}\b(99(\.\d+)?|100(\.0+)?)\s*%|\b(99(\.\d+)?|100(\.0+)?)\s*%[^\n]{0,80}(schema|valid)/i)),
  ],
  "p3-a1": [
    c("Retries", "Retry temporary errors with backoff.", (r) => r.code(/max_retries|\btenacity\b|@retry|\bbackoff\b|num_retries|maxRetries/i)),
    c("Timeouts", "Set a timeout on each model call.", (r) => r.code(/\btimeout(_s|_ms|_seconds)?\b\s*[=:(]|AbortSignal\.timeout|wait_for\(/i)),
    c("A fallback", "When the first provider keeps failing, call the second one.", (r) => r.code(/fall_?back/i)),
    c("Two providers", "Put two model providers behind one interface.", (r) => {
      const on = PROVIDERS.filter(([, re]) => r.code(re)).map(([n]) => n);
      return on.length >= 2 ? { text: on.join(", ") } : null;
    }),
  ],
  "p3-a2": [
    c("Tokens read from each reply", "Read the usage numbers the API returns.", (r) => r.code(/input_tokens|prompt_tokens|prompt_token_count|\.usage\b/)),
    c("Cost worked out per request", "Multiply tokens by the model's price.", (r) => r.code(/\w*cost\w*\s*[=:(]/i)),
    c("Latency measured", "Time each call.", (r) => r.code(/latency|duration_ms|elapsed|perf_counter|performance\.now/i)),
    c("Both written to a log", "Log cost and latency together for each request.", (r) => r.code(/(log|logger|logging|console)\.\w+\(|structlog|INSERT INTO|langfuse/i)),
  ],
  "p3-a3": [c("A README table of cost and latency by model", "Add a table with a row per model (two or more) and columns for cost and latency.", (r) => r.table([COST, LATENCY], 2, [], true))],

  // Course 04: EvalKit
  "p4-a0": [
    c("100 or more cases", "Commit the golden set as JSONL, JSON or CSV in a folder such as evals/.", (r) => r.dataset(100)),
    c("Edge cases marked", "Tag the hard cases in the data, or describe them in the docs.", (r) => r.docs(/edge[ -]cases?/i) ?? ((f) => (f ? r.at(f.path) : null))(r.snap.files.find((f) => /\.(jsonl?|csv)$/.test(f.path) && /edge[ _-]?case/i.test(f.text)))),
  ],
  "p4-a1": [
    c("Checks written in code", "Write plain functions that test the output, such as totals that must add up.", (r) => r.anyCode(/def (check|score|grade|validate|assert|eval)_\w+|(function|const) (check|score|grade|validate)\w+/)),
    c("An LLM judge", "Add a judge prompt for what code can't check.", (r) => r.code(/judge/i)),
    c("The judge compared with your labels", "Report its true positive and true negative rates, or kappa, against your own labels.", (r) => r.docs(/\b(TPR|TNR|kappa|true (positive|negative) rate)\b[^\n]*\d|\bagree(ment|s)?\b[^\n]*\d+(\.\d+)?\s*%/i)),
  ],
  "p4-a2": [
    c("Evals run on every pull request", "Add a GitHub Actions workflow with on: pull_request that runs your evals.", (r) => r.workflow(...evalCi)),
    c("A drop in quality fails the job", "Compare the score with a threshold or baseline, and exit with an error when it's lower.", (r) => r.anyCode(/sys\.exit\((1|\w)|process\.exit\(1|raise SystemExit|fail[_-]?under|assert .*(>=|threshold|baseline|min_)/i) && r.anyCode(/threshold|baseline|min_(score|pass|quality|accuracy)|fail[_-]?under/i)),
    c("The latest run on GitHub passed", "Run the workflow on your main branch too, and fix whatever fails.", (r) => r.green(...evalCi)),
  ],
  "p4-a3": [c("A table of three models on quality, cost and latency", "Add a table with three or more models and a column for each measure.", (r) => r.table([QUALITY, COST, LATENCY], 3))],
  "p4-a4": [c("A write-up of your error analysis", "Write 200 words or more under a heading with the words error analysis: the failures you found, how often, and what you changed.", (r) => r.writeup(/error analysis|failure (analysis|taxonomy)/i, 200, [/\d/]))],

  // Course 05: Ask-the-Docs
  "p5-a0": [
    c("An ingestion pipeline", "Keep loading, chunking and embedding in their own module, such as ingest.py.", (r) => r.path(/(^|\/)[^/]*(ingest|index(er|ing)|pipeline|load_docs|sync)[^/]*\.(py|ts|js|go)$/i) ?? r.code(/def (ingest|index_|build_index|sync)/)),
    c("Only changed documents are processed again", "Store a hash or version for each document and skip the ones that didn't change.", (r) => r.code(/content_hash|doc_hash|sha256|md5|etag|last_modified|lastmod|checksum/i)),
    c("Old chunks are replaced", "Upsert or delete a document's chunks when it changes.", (r) => r.code(/upsert|on conflict|delete_?(where|by|from|chunks|document|many|points)|DELETE FROM/i)),
  ],
  "p5-a1": [
    c("Keyword search", "Add BM25 or Postgres full-text search.", (r) => r.code(/bm25|tsvector|to_tsquery|websearch_to_tsquery|ts_rank|sparse_?vector/i)),
    c("Vector search", "Search embeddings by similarity.", (r) => r.code(/<=>|<->|<#>|cosine|vector_?search|similarity_search|query_points|\.query\(.*embedding/i)),
    c("The two result lists merged", "Combine them, for example with reciprocal rank fusion.", (r) => r.code(/\brrf\b|reciprocal|rank_?fusion|\bfuse\w*|hybrid/i)),
    c("Reranking", "Rerank the merged results with a cross-encoder or a rerank API.", (r) => r.code(/rerank|cross_?-?encoder/i)),
  ],
  "p5-a2": [
    c("Citations in the answer", "Return the source of each claim with the answer.", (r) => r.code(/citation|cited|sources?\s*[:=]/i)),
    c("Citations are links", "Render each citation as a link to its source.", (r) => r.code(/href=|source_url|\burl\b\s*[:=]|\]\(\$?\{/i)),
    c("“I don't know” when the sources don't say", "Tell the model to decline when the passages don't contain the answer.", (r) => r.anyCode(/don['’]?t know|do not know|not enough (information|context|evidence)|cannot (be )?answer|can['’]?t answer|insufficient|unanswerable|abstain|no_answer/i)),
  ],
  "p5-a3": [
    c("A question set of 20 or more", "Commit your test questions with their expected sources in a folder such as evals/.", (r) => r.dataset(20)),
    c("Recall@k", "Measure how often the right passage is in the top k.", (r) => r.anyCode(/recall/i)),
    c("MRR", "Measure how high the right passage ranks.", (r) => r.anyCode(/\bmrr\b|reciprocal_rank\b|mean_reciprocal/i)),
    c("Faithfulness", "Check that each answer is supported by its sources.", (r) => r.anyCode(/faithful|grounded/i)),
  ],
  "p5-a4": [c("An ablation table in the README", "Add a table with a row per setup (three or more, such as vector only, + hybrid, + reranker) and its recall or other scores.", (r) => r.table([/recall|mrr|ndcg|faithful|hit/i], 3, [/rerank/i, /hybrid|bm25|keyword/i], true))],
  "p5-a5": [c("Answers stream to the page", "Stream tokens from your API and show them as they arrive.", (r) => r.code(STREAM)), liveApp],

  // Course 06: ops agent
  "p6-a0": [
    c("Your own MCP server", "Build the server with an official MCP SDK.", (r) => r.code(/FastMCP|MCPServer|McpServer|mcp\.server|modelcontextprotocol\/(sdk\/)?server/)),
    c("Two or more tools", "Register at least two tools on it.", (r) => {
      const n = r.count(/@\w+\.tool\b|\.registerTool\(|\bserver\.tool\(|\bTool\(\s*name=/);
      return n >= 2 ? { text: `${n} tools` } : null;
    }),
  ],
  "p6-a1": [
    c("A limit on steps", "Stop the loop after a maximum number of steps.", (r) => r.code(/max_?(steps|turns|iterations|iters|tool_calls)|step_?(limit|budget)|recursion_limit|stepCountIs/i)),
    c("A limit on tokens or spend", "Count tokens across the run and stop at a budget.", (r) => r.code(/(token|cost|spend|usd)_?(budget|limit|cap)|max_?(total_tokens|budget|cost|spend)|budget_?(tokens|usd)/i)),
    c("A person approves before side effects", "Pause and ask before tools that change or send something.", (r) => r.code(/approv|human_?in_?the_?loop|\binterrupt\(|needs_?confirm|require_?confirm|confirm_?action/i)),
  ],
  "p6-a2": [c("Tracing on agent runs", "Send each run to a tracing tool such as Langfuse, Phoenix or OpenTelemetry.", (r) => r.code(TRACE))],
  "p6-a3": [
    c("30 or more tasks", "Commit your tasks as JSONL, JSON or CSV in a folder such as evals/.", (r) => r.dataset(30)),
    c("Success rate reported", "Write the success rate in the docs.", (r) => r.docs(/success( rate)?[^\n]*\d+(\.\d+)?\s*%|\d+(\.\d+)?\s*%[^\n]*success/i) ?? r.table([/success|pass/i], 1)),
    c("Cost per task reported", "Write the average cost of a task in the docs.", (r) => r.docs(/cost[^\n]*\$\s?\d|\$\s?\d[^\n]*(per|\/|a) ?task/i) ?? r.table([/cost/i], 1)),
    c("pass^3 reported", "Run each task three times and report the share that passes all three.", (r) => r.docs(/pass\s?\^\s?\{?(3|k)|pass³|all (three|3) (runs|trials|attempts)/i)),
  ],
  "p6-a4": [c("A write-up of failures and fixes", "Write 200 words or more under a heading such as Failure modes: what broke and how you fixed it.", (r) => r.writeup(/failure|what (broke|went wrong)|lessons/i, 200, [/fix|solv|chang|mitigat|now /i]))],

  // Course 07: production hardening
  "p7-a0": [
    c("Sign-in or API keys", "Check who is calling before you answer.", (r) => r.code(/verify_(token|jwt|api_key|user)|get_current_user|HTTPBearer|OAuth2|APIKeyHeader|\bjwt\b|next-auth|@clerk|supabase\.auth|better-auth|requireAuth/i)),
    c("Rate limits", "Limit requests per user.", (r) => r.code(/rate_?-?limit|slowapi|\b429\b|@upstash\/ratelimit/i)),
    c("A streaming interface", "Show the answer as it's written.", (r) => r.code(STREAM)),
  ],
  "p7-a1": [
    c("Tracing", "Trace each request.", (r) => r.code(TRACE)),
    c("A dashboard", "Add a screenshot of it to the docs, or commit its JSON definition.", (r) => r.path(/dashboard[^/]*\.(png|jpe?g|webp|gif|json|svg)$/i) ?? r.docs(/!\[[^\]]*dashboard[^\]]*\]\(/i)),
    c("It covers latency, cost, errors and feedback", "List what the dashboard shows in a section named Dashboard or Monitoring.", (r) => r.writeup(/dashboard|monitor|observab/i, 25, [/latency/i, /cost/i, /error/i, /feedback/i])),
  ],
  "p7-a2": [
    c("Evals run before deployment", "Make the deploy job wait for the eval job with needs:, in one GitHub Actions workflow.", (r) => r.workflow(...deployCi)),
    c("The latest run on GitHub passed", "Run it on your main branch and fix whatever fails.", (r) => r.green(...deployCi)),
  ],
  "p7-a3": [
    c("Personal data removed", "Redact personal data before it reaches the model or the logs, for example with Presidio.", (r) => r.code(/presidio|\bpii\b|redact|anonymi[sz]/i)),
    c("Prompt injection detection", "Screen user input and retrieved text.", (r) => r.code(/injection|llama.?guard|prompt.?guard|jailbreak/i)),
    c("Tests for the guardrails", "Add tests with sample personal data and sample attacks.", (r) => {
      const f = r.testFiles.find((x) => /injection|pii|redact|guard/i.test(x.text));
      return f ? r.at(f.path) : null;
    }),
  ],
  "p7-a4": [
    c("Cost report", "Write a Cost section with real numbers.", (r) => r.writeup(/cost/i, 40, [/\$\s?\d/])),
    c("Runbook", "Write 120 words or more on what to do when something breaks.", (r) => r.writeup(/run ?book|incident|on ?call|playbook/i, 120)),
    c("Architecture diagram", "Add an image or a mermaid diagram.", (r) => r.diagram()),
  ],
  "p7-a5": [
    c("Feedback from 5 or more users", "Write 120 words or more in a section named User feedback: how many people used it, what they said and what you changed.", (r) => r.writeup(/feedback|user (test|research|interview)|beta/i, 120, [/\b([5-9]|[1-9]\d+|five|six|seven|eight|nine|ten)\b[^.\n]{0,30}\b(users|people|testers|participants|colleagues|friends)\b/i])),
  ],

  // Course 08: small model
  "p8-a0": [c("A table against the frontier model", "Add a table with both models and their quality, latency and cost.", (r) => r.table([QUALITY, COST, LATENCY], 2, [/tuned|lora|qlora|\bft\b/i]))],
  "p8-a1": [c("Served with vLLM or Ollama", "Call the model through a vLLM or Ollama server in your code or compose file.", (r) => r.anyCode(/\bvllm\b|\bollama\b/i))],
  "p8-a2": [
    c("A published model card", "Link your Hugging Face model in the README. The model needs its own README there.", async (r) => {
      const NOT_MODELS = /^(datasets|spaces|docs|blog|papers|learn|collections|models|settings|join|organizations|posts|chat|tasks)$/;
      const ids = [...new Set([...(r.readme?.text ?? "").matchAll(/(?:huggingface\.co|hf\.co)\/([\w.-]+)\/([\w.-]+)/g)].filter((m) => !NOT_MODELS.test(m[1])).map((m) => `${m[1]}/${m[2].replace(/\.$/, "")}`))];
      // Any base model would pass too, so the id has to say it's a fine-tune or belong to the learner.
      for (const id of ids.slice(0, 5)) {
        const own = id.split("/")[0].toLowerCase() === r.snap.owner.toLowerCase();
        if ((own || /lora|tun|ft|sft|distil|adapter/i.test(id)) && (await hasModelCard(id))) return { text: id, url: `https://huggingface.co/${id}` };
      }
      return null;
    }),
  ],
  "p8-a3": [c("An honest write-up", "Write 250 words or more on the results: where the fine-tune won, where it lost, and whether you'd use it.", (r) => r.writeup(/result|write.?up|finding|conclusion|lessons|verdict|fine.?tun/i, 250, [/\b(lost|loses?|worse|lower|behind|fail\w*|limit\w*|trade.?offs?)\b/i, /\d/]))],

  // Course 09: design doc
  "p9-a0": [
    c("Requirements", "Add a Requirements section.", (r) => r.writeup(/requirement|goals|scope/i, 40)),
    c("SLOs with numbers", "Add measurable targets, such as p95 latency under 3 s and 99.5% uptime.", (r) => r.docs(/\b(SLOs?|p9[059]|uptime|availability)\b[^\n]*\d/i)),
  ],
  "p9-a1": [c("Architecture diagram", "Add an image or a mermaid diagram.", (r) => r.diagram())],
  "p9-a2": [c("A cost model with numbers", "Add a Cost section that goes from requests and tokens to dollars.", (r) => r.writeup(/cost/i, 40, [/token/i, /\$\s?\d/, /request|quer|user|call/i]))],
  "p9-a3": [c("An eval plan", "Add an Evaluation section: the test set, the metrics and the bar to ship.", (r) => r.writeup(/eval|quality/i, 60, [/metric|recall|accura|faithful|judge|pass|score/i]))],
  "p9-a4": [c("Risks and failure modes", "Add a section on what can go wrong and how you'd limit it.", (r) => r.writeup(/risk|failure/i, 60))],

  // Course 10: portfolio
  "p10-a0": [c("Links to three of your project repositories", "Link three of your own public repositories from this README or site.", (r) => flagships(r, (t) => words(t) >= 50))],
  "p10-a1": [
    c("Each has a demo video", "Add a YouTube, Loom or Vimeo link (or a committed video) to each project's README.", (r) => flagships(r, (t) => /youtu\.?be|loom\.com|vimeo\.com|\.mp4|\.webm|github\.com\/user-attachments/i.test(t))),
    c("Each has an eval table", "Add a table with your scores to each project's README.", (r) => flagships(r, (t) => tables({ path: "", text: t }).some((x) => (QUALITY.test(x.header) || QUALITY.test(x.rows.join(" "))) && /\d/.test(x.rows.join(" "))))),
    c("Each has an architecture diagram", "Add an image or mermaid diagram to each project's README.", (r) => flagships(r, (t) => /```mermaid/.test(t) || /!\[[^\]]*(arch|diagram|flow|design|system)[^\]]*\]|(arch|diagram|flow|design|system)[^\s)"']*\.(png|svg|jpe?g|webp)/i.test(t))),
  ],
  "p10-a2": [
    c("Three posts that are online", "List the links under a heading such as Writing or Blog posts.", async (r) => {
      const urls = new Set<string>();
      for (const f of r.docFiles) {
        const re = /(^|\n)#{1,6}[^\n]*(writing|blog|posts?|articles?)[^\n]*\n([\s\S]*?)(?=\n#{1,6}\s|$)/gi;
        for (const m of f.text.matchAll(re)) for (const u of external(m[3])) if (isPublicUrl(u) && new URL(u).pathname.length > 1) urls.add(u.replace(/\/$/, ""));
      }
      const live: string[] = [];
      for (const u of [...urls].slice(0, 6)) if (await answers(u)) live.push(u);
      return live.length >= 3 ? { text: `${live.length} posts` } : null;
    }),
  ],
  "p10-a3": [
    c("A merged pull request in someone else's project", "Get a pull request merged in a public repository you don't own, from this GitHub account.", async (r) => {
      const url = await mergedPullElsewhere(r.snap.owner);
      return url ? { text: url.replace("https://github.com/", ""), url } : null;
    }),
  ],
};

export interface CheckResult {
  label: string;
  ok: boolean;
  evidence?: Evidence;
  fix: string;
}
export interface RepoReport {
  /** criterion id -> its checks */
  criteria: Record<string, CheckResult[]>;
  passed: string[];
  warnings: string[];
}

const SECRET = /\b(sk-ant-[\w-]{20,}|sk-(proj-)?[A-Za-z0-9_-]{32,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|github_pat_\w{40,}|hf_[A-Za-z]{30,}|AIza[\w-]{35})\b/;

function warnings(r: RepoContext) {
  const out: string[] = [];
  const env = r.snap.paths.find((p) => /(^|\/)\.env(\.(local|production|prod))?$/.test(p));
  if (env) out.push(`${env} is public in this repository. If it holds real keys, revoke them, then remove the file and add it to .gitignore.`);
  const leak = r.snap.files.find((f) => SECRET.test(f.text));
  if (leak) out.push(`${leak.path} seems to contain a secret key. Anyone can read it, so revoke that key now: deleting the file isn't enough.`);
  if (r.snap.partial) out.push("This repository is large, so some files weren't read. Link the project's own folder (github.com/you/repo/tree/main/folder) if something is missing.");
  return out;
}

export async function checkRepo(snap: RepoSnapshot, ids: string[]): Promise<RepoReport> {
  const ctx = new RepoContext(snap);
  const criteria: RepoReport["criteria"] = {};
  await Promise.all(
    ids.map(async (id) => {
      criteria[id] = await Promise.all(
        (RULES[id] ?? []).map(async (k): Promise<CheckResult> => {
          const e = await k.find(ctx);
          return { label: k.label, ok: Boolean(e), evidence: e ?? undefined, fix: k.fix };
        }),
      );
    }),
  );
  return { criteria, passed: ids.filter((id) => criteria[id].length > 0 && criteria[id].every((x) => x.ok)), warnings: warnings(ctx) };
}
