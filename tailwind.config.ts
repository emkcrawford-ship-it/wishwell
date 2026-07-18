import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FAF6ED",
          dark: "#F1EAD8",
        },
        navy: {
          DEFAULT: "#14213D",
          light: "#233156",
          soft: "#3A4A78",
        },
        gold: {
          DEFAULT: "#C9A24B",
          light: "#E4C77C",
          dark: "#A17F32",
        },
        coral: "#FF7F66",
        sky: "#4FB6E8",
        mint: "#4FD1A5",
        ink: "#1C1B19",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-sora)", "system-ui", "sans-serif"],
        stub: ["var(--font-jetbrains)", "monospace"],
      },
      borderRadius: {
        stub: "1.25rem",
      },
      boxShadow: {
        card: "0 12px 32px -12px rgba(20, 33, 61, 0.18)",
        stub: "0 8px 24px -8px rgba(20, 33, 61, 0.22)",
      },
      backgroundImage: {
        "grain": "url('/textures/grain.png')",
      },
    },
  },
  plugins: [],
};
export default config;
