import type { Config } from "tailwindcss";

// Design system "Nihongo Learning Platform" — lihat docs/DESIGN-SYSTEM.md
// Basis: putih & navy. Aksen: biru. Sentuhan hangat: amber terbatas untuk sorotan/CTA sekunder.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class", // dark mode = pengembangan berikutnya, disiapkan dari awal
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#F0F4FA", 100: "#DCE6F2", 200: "#B9CCE6", 300: "#8CABD4",
          400: "#5B85BE", 500: "#3866A6", 600: "#2A5189", 700: "#1F3E6B",
          800: "#162C4D", 900: "#0E1D33", 950: "#081226",
        },
        accent: {
          50: "#EFF6FF", 100: "#DBEAFE", 200: "#BFDBFE", 300: "#93C5FD",
          400: "#60A5FA", 500: "#3B82F6", 600: "#2563EB", 700: "#1D4ED8",
          800: "#1E40AF", 900: "#1E3A8A",
        },
        warm: {
          300: "#FCD34D", 400: "#FBBF24", 500: "#F59E0B",
        },
        success: "#2FBF71",
        danger: "#E5484D",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        jp: ["\"Hiragino Kaku Gothic ProN\"", "\"Yu Gothic\"", "\"Noto Sans JP\"", "sans-serif"],
      },
      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
