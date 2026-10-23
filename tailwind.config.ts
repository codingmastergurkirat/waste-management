import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sky: {
          primary: "#38BDF8",
          deep: "#0284C7",
          light: "#E0F2FE",
        },
        cream: {
          DEFAULT: "#FFFDF5",
          warm: "#FFFDF5",
        },
        beige: {
          DEFAULT: "#F5EBD8",
          soft: "#EDE0C8",
        },
        brand: {
          text: "#1F2937",
          secondary: "#64748B",
          success: "#16A34A",
          error: "#DC2626",
        },
      },
      fontFamily: {
        sans: ["var(--font-share-tech)", "sans-serif"],
        "share-tech": ["var(--font-share-tech)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
