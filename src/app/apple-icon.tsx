import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Hex is allowed here only: the image is rendered outside the app's CSS. Same palette as opengraph-image.tsx.
// iOS fills transparent areas with black, so the mark sits on a solid ink tile.
const INK = "#13233b";
const CREAM = "#f3efe6";
const ACCENT = "#5b9bff";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: INK }}>
        <svg width={116} height={116} viewBox="0 0 32 32" fill="none">
          <path d="M6 27 V19.5 a3.5 3.5 0 0 1 3.5 -3.5 H19 a3.5 3.5 0 0 0 3.5 -3.5 V8.5" stroke={CREAM} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="6" cy="27" r="2.6" fill={CREAM} />
          <circle cx="22.5" cy="7" r="5" fill={ACCENT} />
          <circle cx="22.5" cy="7" r="1.9" fill={INK} />
        </svg>
      </div>
    ),
    size,
  );
}
