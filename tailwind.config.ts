import type { Config } from "tailwindcss";

// Design system "Nihongo Learning Platform" — lihat docs/DESIGN-SYSTEM.md
// Palet IDENTITAS PROGRAM (keputusan pemilik 10 Des 2026 — diselaraskan dengan
// tampilan Space e-learning & seri TikTok @jepangdarinol):
// ink #181A22 · krem #FAF7F2 · slate #9AA3B2 · kuning stabilo #FFD93D ·
// hijau benar #2FBF71 · indigo N4 #4F6BED · merah boss #E5484D.
// Nama token lama dipertahankan (navy = keluarga ink, accent = indigo,
// warm = stabilo) agar tidak ada komponen yang perlu ditulis ulang.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class", // dark mode = pengembangan berikutnya, disiapkan dari awal
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#FAF7F2", 100: "#F1EBDF", 200: "#E2D9C6", 300: "#C9BFA6",
          400: "#8E8FA3", 500: "#5C5F73", 600: "#3A3D4D", 700: "#2A2C38",
          800: "#1E2029", 900: "#181A22", 950: "#101218",
        },
        accent: {
          50: "#EEF1FE", 100: "#E3E9FD", 200: "#C3CFFB", 300: "#9DB1F8",
          400: "#7791F3", 500: "#4F6BED", 600: "#3D56D9", 700: "#3148B8",
          800: "#283B94", 900: "#1F2E73",
        },
        warm: {
          300: "#FFD93D", 400: "#F5C81E", 500: "#E0B400",
        },
        // Merah aksen landing (mockup pemilik 10 Des 2026) — khusus
        // halaman utama + header/footer publik.
        brand: {
          50: "#FDECEC", 100: "#FBD5D5", 200: "#F6A6A6", 300: "#F07A7A",
          400: "#E94F4F", 500: "#E63946", 600: "#D62839", 700: "#B91F30",
          800: "#9A1B29", 900: "#7C1622",
        },
        slate: "#9AA3B2",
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
