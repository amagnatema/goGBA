import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/seo";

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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #030712 0%, #071125 52%, #100828 100%)",
          color: "#f1f7ff",
          fontFamily: "Arial, sans-serif",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 92,
              height: 92,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #1fe7ff",
              borderRadius: 8,
              background: "#061936",
              color: "#1fe7ff",
              fontSize: 56,
              fontWeight: 900,
            }}
          >
            G
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ color: "#1fe7ff", fontSize: 28, fontWeight: 700 }}>{siteConfig.domain}</div>
            <div style={{ color: "#90a4cf", fontSize: 24 }}>Browser-based Game Boy Advance emulator</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ maxWidth: 940, fontSize: 82, fontWeight: 900, lineHeight: 0.95 }}>
            Play GBA Games Online
          </div>
          <div style={{ maxWidth: 840, color: "#c6d7ff", fontSize: 32, lineHeight: 1.25 }}>
            Load local .gba ROMs in your browser with keyboard controls, mobile controls, and local save states.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
