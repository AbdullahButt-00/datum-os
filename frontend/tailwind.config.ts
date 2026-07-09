import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1A2230",
        blueprint: "#3E6E94",
        line: "#5A6473",
        paper: "#FBFAF7",
        paper2: "#F4F2EC",
        hairline: "#E4E1D9",
        hairline2: "#EDEAE2",
        amber: "#B07A21",
        slate: "#5A6473",
        healthy: "#3F7A5E",
        attention: "#B07A21",
        risk: "#C8472E",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        blueprint: "linear-gradient(0deg, rgba(74,122,150,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(74,122,150,0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
    },
  },
  plugins: [],
};
export default config;
