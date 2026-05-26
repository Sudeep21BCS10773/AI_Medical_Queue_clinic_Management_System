/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Arial", "sans-serif"],
        display: ["Manrope", "Inter", "Arial", "sans-serif"],
      },
      colors: {
        ink: "#071c25",
        slate: "#607278",
        sea: "#087f79",
        mint: "#12b899",
        cloud: "#f4f9f8",
      },
      boxShadow: {
        glow: "0 24px 70px rgba(8,127,121,.14)",
        soft: "0 10px 35px rgba(7,28,37,.06)",
      },
    },
  },
  plugins: [],
};
