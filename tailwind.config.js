/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "#f6f7f5",
        raised: "#edefeb",
        line: "#dfe3dd",
        ink: { DEFAULT: "#16201b", 2: "#48534d", 3: "#626d67" },
        bottle: { DEFAULT: "#0f3d2e", dark: "#0a2e22", pale: "#bdd0c6" },
        marigold: { DEFAULT: "#f4b52b", dark: "#e5a413" }, // reserved for the lowest price and the search button
        good: "#14723f",
        bad: "#b3261e",
      },
      fontFamily: {
        sans: ["Instrument Sans Variable", "system-ui", "sans-serif"],
        display: ["Bricolage Grotesque Variable", "Instrument Sans Variable", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: { DEFAULT: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
