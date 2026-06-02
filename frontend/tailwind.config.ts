import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        panel: {
          bg: "#0b0f19",
          card: "#111827",
          border: "#1f2937",
        },
        gateway: {
          success: "#10b981", // Emerald
          danger: "#ef4444",  // Red
          primary: "#6366f1", // Indigo
          secondary: "#06b6d4" // Cyan
        }
      },
    },
  },
  plugins: [],
};
export default config;
