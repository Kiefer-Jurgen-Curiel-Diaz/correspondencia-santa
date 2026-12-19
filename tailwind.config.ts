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
          cream: "#FBF6EC",
          parchment: "#FFFDF8",
          ink: "#261A16",
          muted: "#5E4942",
          red: "#9E1B24",
          redHover: "#81151D",
          pine: "#173D2E",
          pineLight: "#235340",
          gold: "#B8862D",
          goldSoft: "#F3E6C8",
          border: "#E5D7BE",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        handwriting: ["var(--font-handwriting)", "cursive"],
      },
      boxShadow: {
        postcard: "0 14px 36px -12px rgba(38, 26, 22, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
