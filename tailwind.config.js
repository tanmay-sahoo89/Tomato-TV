/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0a",
        surface: "#141414",
        surface2: "#1f1f1f",
        accent: "#e50914",
        accent2: "#ff4d5e",
        muted: "#8c8c8c"
      },
      fontFamily: {
        display: ["Bebas Neue", "Arial Narrow", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"]
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } }
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        fadeIn: "fadeIn .4s ease-out"
      }
    },
  },
  plugins: [],
}
