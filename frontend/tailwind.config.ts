import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F5F0",
        surface: "#FFFFFF",
        ink: "#17212B",
        "ink-muted": "#4A5866",
        "border-ticket": "#D7D2C8",
        "border-strong": "#B8B1A4",
        primary: {
          DEFAULT: "#1F5C4A",
          hover: "#18493B",
          soft: "#E9F1EE",
        },
        warning: {
          DEFAULT: "#8A5A0B",
          soft: "#F7EFE0",
        },
        danger: {
          DEFAULT: "#A4343A",
          soft: "#F9EAEB",
        },
      },
      fontFamily: {
        sans: ['"Source Sans 3"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        DEFAULT: "8px",
        ticket: "8px",
      },
      spacing: {
        18: "4.5rem",
      },
      boxShadow: {
        ticket: "0 1px 2px rgba(23, 33, 43, 0.05)",
      },
    },
  },
  plugins: [],
} satisfies Config;
