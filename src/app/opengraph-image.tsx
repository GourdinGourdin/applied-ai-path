import { ImageResponse } from "next/og";
import { courses } from "@/data/courses";

export const alt = "Applied AI Path: a free career track to become an applied AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#111318", color: "#ffffff", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#FFE600", display: "flex", alignItems: "center", justifyContent: "center", color: "#111318", fontSize: 40, fontWeight: 800 }}>A</div>
          <div style={{ fontSize: 36, fontWeight: 700 }}>Applied AI Path</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, maxWidth: 980 }}>Become an applied AI engineer</div>
          <div style={{ fontSize: 32, color: "#c9ccd3", maxWidth: 980 }}>LLM APIs, evals, RAG, agents and MCP, production, fine-tuning, system design and interview prep.</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {courses.map((c) => (
            <div key={c.id} style={{ flex: 1, height: 14, borderRadius: 7, background: c.color }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
