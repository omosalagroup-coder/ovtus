import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        mint: "#24d3a2",
        lime: "#d4f264",
        reef: "#0d9488",
        cobalt: "#2454d3",
        clay: "#f46f4e",
        pearl: "#f7faf8"
      },
      boxShadow: {
        glow: "0 20px 70px rgba(36, 211, 162, 0.24)"
      }
    }
  },
  plugins: []
};

export default config;
