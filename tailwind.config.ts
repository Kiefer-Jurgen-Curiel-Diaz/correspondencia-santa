import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        christmas: {
          cream: "#F2FAF5",
          parchment: "#FFFFFF",
          ink: "#132A1E",
          muted: "#3E5C4B",
          red: "#D91E2A",
          redHover: "#B51620",
          pine: "#0B6E3D",
          pineLight: "#128A4E",
          pineDark: "#064427",
          gold: "#F2B705",
          goldSoft: "#FFF2B8",
          border: "#CBE4D5",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        handwriting: ["var(--font-handwriting)", "cursive"],
      },
      boxShadow: {
        postcard: "0 18px 42px -12px rgba(4, 34, 18, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
