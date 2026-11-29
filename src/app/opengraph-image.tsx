import { ImageResponse } from "next/og";

export const alt = "StudySphere — Find Your Ideal Skill Study Partner";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#0E0E10",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          padding: "48px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "20px",
              background: "#F55B29",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#111111",
              fontSize: "42px",
              fontWeight: "900",
            }}
          >
            S
          </div>
          <span
            style={{
              color: "#F5F5F7",
              fontSize: "56px",
              fontWeight: "800",
              letterSpacing: "-1.5px",
            }}
          >
            StudySphere
          </span>
        </div>

        <div
          style={{
            fontSize: "36px",
            fontWeight: "700",
            color: "#F55B29",
            textAlign: "center",
            marginBottom: "20px",
            letterSpacing: "-0.5px",
          }}
        >
          Find Your Ideal Skill Study Partner
        </div>

        <div
          style={{
            fontSize: "22px",
            color: "#A1A1AA",
            textAlign: "center",
            maxWidth: "760px",
            lineHeight: "1.5",
          }}
        >
          Rule-based peer matching by topic, level, availability, and study goals. Built for focused college learners.
        </div>
      </div>
    ),
    { ...size }
  );
}
