import { ImageResponse } from "next/og";

/**
 * Open Graph image generator
 * Creates a social media preview image
 */
export const alt = "Atomic Habits - Track Your Daily Habits";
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
          fontSize: 60,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontFamily: "system-ui",
        }}
      >
        <div
          style={{
            fontSize: 80,
            marginBottom: 20,
          }}
        >
          ⚡
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: "bold",
            marginBottom: 20,
          }}
        >
          Atomic Habits
        </div>
        <div
          style={{
            fontSize: 36,
            opacity: 0.9,
          }}
        >
          Track Your Daily Habits & Build Consistency
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

