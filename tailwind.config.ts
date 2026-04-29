import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        syne: ["var(--font-syne)", "sans-serif"],
        dm: ["var(--font-dm-sans)", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#0A0A0F",
          2: "#12121A",
          3: "#1C1C28",
        },
        surface: {
          DEFAULT: "#22222F",
          2: "#2A2A3A",
        },
        border: "#3A3A50",
        amber: {
          DEFAULT: "#F5A623",
          dim: "#7A5210",
          glow: "#FFD080",
        },
        "ni-text": "#F0EEE8",
        muted: {
          DEFAULT: "#8E8EA0",
          2: "#5A5A70",
        },
        accent: {
          purple: "#A088F0",
          green: "#63C857",
          coral: "#F08264",
          blue: "#4A9EF0",
          pink: "#D070D0",
        },
      },
      borderRadius: {
        ni: "12px",
        "ni-sm": "8px",
        "ni-lg": "20px",
      },
      backgroundImage: {
        "amber-radial":
          "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 70%)",
      },
    },
  },
  plugins: [],
};

export default config;
