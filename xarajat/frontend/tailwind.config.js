/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0f0f10",
        card: "#1a1a1a",
        accent: "#0a84ff",
        green: "#30d158",
        red: "#ff453a",
        orange: "#ff9500",
        muted: "#888899",
      },
    },
  },
  plugins: [],
};

