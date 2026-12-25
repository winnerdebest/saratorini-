import { ImageResponse } from "next/og";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const alt =
  "Santorini Passport & Travel Agency — Passports, Travel Visas & International Flights";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function getHeroDataUri(): string | null {
  try {
    const imgPath = path.join(process.cwd(), "public", "images", "hero-santorini.jpg");
    const buf = fs.readFileSync(imgPath);
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export default function OpenGraphImage() {
  const heroSrc = getHeroDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          backgroundColor: "#0E1B33",
          color: "#F8F7F3",
          overflow: "hidden",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Background Santorini Twilight Photo */}
        {heroSrc && (
          <img
            src={heroSrc}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "1200px",
              height: "630px",
              objectFit: "cover",
            }}
          />
        )}

        {/* Deep Passport Navy directional gradient overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(90deg, rgba(11,21,40,0.97) 0%, rgba(14,27,51,0.90) 56%, rgba(14,27,51,0.28) 100%)",
          }}
        />

        {/* Subtle Brushed Brass framing border */}
        <div
          style={{
            position: "absolute",
            top: "24px",
            left: "24px",
            right: "24px",
            bottom: "24px",
            border: "1.5px solid rgba(223,192,122,0.42)",
            borderRadius: "6px",
            display: "flex",
          }}
        />

        {/* Content Column */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: "820px",
            height: "100%",
          }}
        >
          {/* Brand Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <svg
              width="52"
              height="52"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="18" cy="18" r="16" stroke="#F8F7F3" strokeWidth="1.4" />
              <circle
                cx="18"
                cy="18"
                r="12"
                stroke="#DFC07A"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <path
                d="M18 4.5L20.4 15.6L31.5 18L20.4 20.4L18 31.5L15.6 20.4L4.5 18L15.6 15.6L18 4.5Z"
                stroke="#F8F7F3"
                strokeWidth="1.3"
              />
              <circle cx="18" cy="18" r="2.8" fill="#DFC07A" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "28px",
                  letterSpacing: "0.14em",
                  color: "#F8F7F3",
                  fontWeight: 500,
                }}
              >
                SANTORINI
              </span>
              <span
                style={{
                  fontSize: "14px",
                  letterSpacing: "0.06em",
                  color: "#DFC07A",
                  fontFamily: "sans-serif",
                  marginTop: "2px",
                }}
              >
                Passport &amp; Travel Agency
              </span>
            </div>
          </div>

          {/* Hero Value Proposition */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                fontSize: "58px",
                lineHeight: 1.08,
                color: "#F8F7F3",
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              Passports, travel visas, and flights sorted before takeoff.
            </div>
            <div
              style={{
                fontSize: "22px",
                lineHeight: 1.45,
                color: "rgba(248,247,243,0.85)",
                fontFamily: "sans-serif",
                maxWidth: "660px",
              }}
            >
              Apply online for your Santorini Passport, international visas, and
              flight bookings. Reviewed first, pay by invoice only once approved.
            </div>
          </div>

          {/* Bottom Highlights Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "28px",
              fontSize: "17px",
              fontFamily: "sans-serif",
              color: "#DFC07A",
            }}
          >
            <span>Santorini Passports</span>
            <span style={{ color: "rgba(248,247,243,0.35)" }}>•</span>
            <span>International Visas</span>
            <span style={{ color: "rgba(248,247,243,0.35)" }}>•</span>
            <span>Airline Bookings</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
