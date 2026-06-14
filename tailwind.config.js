/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Apple-inspired neutral surface palette (graphite/onyx).
        surface: {
          base: "#0b0b0f",
          raised: "#141419",
          overlay: "#1c1c23",
          border: "#2a2a33",
        },
        content: {
          primary: "#f5f5f7",
          secondary: "#a1a1aa",
          tertiary: "#6b6b76",
        },
        accent: {
          DEFAULT: "#7c5cff",
          hover: "#8f72ff",
          soft: "rgba(124, 92, 255, 0.12)",
        },
        // Mood gradient anchors (1 = low → 5 = great).
        mood: {
          1: "#ff6b6b",
          2: "#ff9f6b",
          3: "#ffd76b",
          4: "#8fd86b",
          5: "#5cc8ff",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "Inter",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.35)",
        glow: "0 0 0 1px rgba(124,92,255,0.4), 0 8px 32px rgba(124,92,255,0.25)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in": "scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 1.5s infinite",
      },
    },
  },
  plugins: [],
};
