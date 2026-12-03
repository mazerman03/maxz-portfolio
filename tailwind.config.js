/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#050505", // page background
        surface: "#0c0c0c", // cards
        elevated: "#131313", // inputs, chips, raised elements
        line: "#1f1f1f", // hairline borders
        "line-strong": "#2e2e2e",
        secondary: "#a3a3a3", // body copy
        muted: "#8b8b8b", // captions, meta (AA on surface)
        "white-100": "#f5f5f5",
        accent: {
          DEFAULT: "#22c55e",
          bright: "#4ade80",
          deep: "#15803d",
        },
      },
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ['"Geist Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      screens: {
        xs: "450px",
      },
      keyframes: {
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        scrollDot: {
          "0%": { transform: "translateY(0)", opacity: "1" },
          "70%": { transform: "translateY(14px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "0" },
        },
      },
      animation: {
        blink: "blink 1.1s step-end infinite",
        "scroll-dot": "scrollDot 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
