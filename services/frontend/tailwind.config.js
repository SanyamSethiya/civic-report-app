/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#16202B",
          navy: "#0F1B2D",
        },
        paper: "#F4F6F5",
        signal: {
          amber: "#F2A93B",
        },
        status: {
          pending: "#D6483F",
          progress: "#E8A93B",
          resolved: "#1F9D6D",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
