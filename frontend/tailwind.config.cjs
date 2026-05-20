/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        lens: {
          50: "#f4f7fb",
          100: "#e7eef7",
          200: "#cad9ed",
          300: "#9bb6db",
          400: "#658ec5",
          500: "#436fae",
          600: "#335a92",
          700: "#2b4877",
          800: "#283e62",
          900: "#253553",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
