import typography from "@tailwindcss/typography";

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
      // `prose-site`: article text for blog posts, in the site's black & green palette.
      typography: {
        site: {
          css: {
            "--tw-prose-body": "#d4d4d4",
            "--tw-prose-headings": "#ffffff",
            "--tw-prose-lead": "#a3a3a3",
            "--tw-prose-links": "#4ade80",
            "--tw-prose-bold": "#ffffff",
            "--tw-prose-counters": "#8b8b8b",
            "--tw-prose-bullets": "#22c55e",
            "--tw-prose-hr": "#1f1f1f",
            "--tw-prose-quotes": "#f5f5f5",
            "--tw-prose-quote-borders": "#22c55e",
            "--tw-prose-captions": "#8b8b8b",
            "--tw-prose-kbd": "#f5f5f5",
            "--tw-prose-kbd-shadows": "255 255 255",
            "--tw-prose-code": "#f5f5f5",
            "--tw-prose-pre-code": "#e5e5e5",
            "--tw-prose-pre-bg": "#0c0c0c",
            "--tw-prose-th-borders": "#2e2e2e",
            "--tw-prose-td-borders": "#1f1f1f",
            a: {
              textDecorationThickness: "1px",
              textUnderlineOffset: "3px",
              transition: "color 0.2s",
            },
            "a:hover": { color: "#86efac" },
            "h2, h3, h4": { letterSpacing: "-0.01em" },
            // Inline code as a small chip instead of backticks.
            "code::before": { content: "none" },
            "code::after": { content: "none" },
            ":not(pre) > code": {
              backgroundColor: "#131313",
              border: "1px solid #1f1f1f",
              borderRadius: "0.375rem",
              padding: "0.125em 0.375em",
              fontWeight: "500",
            },
            pre: { border: "1px solid #1f1f1f", borderRadius: "0.75rem" },
          },
        },
      },
    },
  },
  plugins: [typography],
};
