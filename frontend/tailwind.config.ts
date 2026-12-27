import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15231d",
        forest: "#1d6549",
        mint: "#dff3e8",
        paper: "#f8faf7",
      },
      boxShadow: { soft: "0 18px 50px rgba(26, 54, 40, .09)" },
    },
  },
  plugins: [],
};

export default config;
