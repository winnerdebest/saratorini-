import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0E1B33",
        }}
      >
        <svg
          width="136"
          height="136"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="26" stroke="#F8F7F3" strokeWidth="2.2" />
          <circle
            cx="32"
            cy="32"
            r="19.5"
            stroke="#DFC07A"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <path
            d="M32 9L36.2 27.8L55 32L36.2 36.2L32 55L27.8 36.2L9 32L27.8 27.8L32 9Z"
            stroke="#F8F7F3"
            strokeWidth="2.2"
          />
          <circle cx="32" cy="32" r="4.8" fill="#DFC07A" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
