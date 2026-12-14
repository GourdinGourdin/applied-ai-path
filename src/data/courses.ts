import { rawCourses } from "./raw";
import { sprintLayers } from "./sprint";
import type { Course, IconKey, Level } from "./types";

const meta: Record<string, { slug: string; level: Level; color: string; icon: IconKey; skills: string[] }> = {
  p0: { slug: "orientation", level: "Beginner", color: "#6366F1", icon: "compass", skills: ["Dev setup", "API keys", "The AI engineer role"] },
  p1: { slug: "software-foundations", level: "Beginner", color: "#3B82F6", icon: "code", skills: ["Python", "FastAPI", "SQL", "Docker", "Testing"] },
  p2: { slug: "how-llms-work", level: "Beginner", color: "#8B5CF6", icon: "brain", skills: ["Transformers", "Embeddings", "Tokenization", "Sampling"] },
  p3: { slug: "llm-apis", level: "Intermediate", color: "#10B981", icon: "plug", skills: ["Prompting", "Structured outputs", "Streaming", "Caching"] },
  p4: { slug: "evals", level: "Intermediate", color: "#F97316", icon: "flask", skills: ["Error analysis", "LLM-as-judge", "Tracing", "CI evals"] },
  p5: { slug: "rag", level: "Intermediate", color: "#06B6D4", icon: "library", skills: ["Hybrid search", "Reranking", "Chunking", "RAG evals"] },
  p6: { slug: "agents-mcp", level: "Advanced", color: "#EF4444", icon: "bot", skills: ["Tool use", "MCP", "Context engineering", "Agent evals"] },
  p7: { slug: "production-llmops", level: "Advanced", color: "#64748B", icon: "rocket", skills: ["Latency", "Cost", "Guardrails", "Observability"] },
  p8: { slug: "fine-tuning", level: "Advanced", color: "#EC4899", icon: "sliders", skills: ["LoRA", "Distillation", "vLLM", "Quantization"] },
  p9: { slug: "ai-system-design", level: "Advanced", color: "#14B8A6", icon: "network", skills: ["Architecture", "Estimation", "Trade-offs"] },
  p10: { slug: "interviews-portfolio", level: "Advanced", color: "#A16207", icon: "briefcase", skills: ["Coding", "Take-homes", "Mock interviews", "Portfolio"] },
};

export const courses: Course[] = rawCourses.map((c) => {
  const L = sprintLayers[c.id];
  const res = c.res.map((r, i) => (L?.fix?.[i] ? { ...r, ...L.fix[i] } : r));
  return {
    ...c,
    ...meta[c.id],
    summary: c.goal,
    res: L?.addRes ? [...res, ...L.addRes] : res,
    ex: L?.addEx ? [...c.ex, ...L.addEx] : c.ex,
    sprint: L?.sprint,
    fullSkip: L?.fullSkip,
  };
});

export const courseBySlug = (slug: string) => courses.find((c) => c.slug === slug);
export const courseById = (id: string) => courses.find((c) => c.id === id);
export const courseNumber = (c: Course) => courses.indexOf(c);
