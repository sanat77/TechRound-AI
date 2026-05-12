/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        body: "#121218",
        card: "#1a1a22",
        border: "#2a2a35",
        accent: "#3b82f6",
        "accent-hover": "#2563eb",
        muted: "#666666",
        danger: "#f87171",
        success: "#4ade80",
        warning: "#facc15",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
