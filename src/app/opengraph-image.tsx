import { ImageResponse } from "next/og";
import { facts } from "@/components/landing/facts";

export const alt = "Applied AI Path: a free career track to become an applied AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex is allowed here only: the image is rendered outside the app's CSS.
const INK = "#13233b";
const INK_2 = "#1d3150";
const CREAM = "#f3efe6";
const MUTED = "#a8b4c6";
const ACCENT = "#ff6b35";

export default async function Image() {
  const stats = [
    [String(facts.courses), "courses"],
    [`${facts.sprintWeeks} weeks`, "to job-ready"],
    [String(facts.sprintProjects), "portfolio projects"],
    [String(facts.questions), "interview questions"],
  ];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: INK, color: CREAM, padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width={64} height={64} viewBox="0 0 32 32" fill="none">
            <path d="M6 27 V19.5 a3.5 3.5 0 0 1 3.5 -3.5 H19 a3.5 3.5 0 0 0 3.5 -3.5 V8.5" stroke={CREAM} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="6" cy="27" r="2.6" fill={CREAM} />
            <circle cx="22.5" cy="7" r="5" fill={ACCENT} />
            <circle cx="22.5" cy="7" r="1.9" fill={INK} />
          </svg>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>
            <span>applied</span>
            <span style={{ color: ACCENT }}>ai</span>
            <span>path</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 3, color: MUTED, textTransform: "uppercase" }}>Free career track</div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 74, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>
            <span>Become an&nbsp;</span>
            <span style={{ color: ACCENT }}>applied AI engineer</span>
          </div>
          <div style={{ fontSize: 30, color: MUTED, maxWidth: 1000, lineHeight: 1.35 }}>LLM APIs, evals, RAG, agents and MCP, production, fine-tuning, system design and interview prep.</div>
        </div>

        <div style={{ display: "flex", borderTop: `1px solid ${INK_2}`, paddingTop: 28 }}>
          {stats.map(([value, label], i) => (
            <div key={label} style={{ display: "flex", flexDirection: "column", flex: 1, paddingLeft: i === 0 ? 0 : 28, borderLeft: i === 0 ? "none" : `1px solid ${INK_2}` }}>
              <div style={{ fontSize: 40, fontWeight: 800 }}>{value}</div>
              <div style={{ fontSize: 22, color: MUTED }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
