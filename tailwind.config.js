/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          cyan: "#06b6d4",
          lime: "#84cc16",
          amber: "#f59e0b",
          rose: "#f43f5e",
        },
      },
      boxShadow: {
        glow: "0 20px 45px -20px rgba(6, 182, 212, 0.45)",
      },
    },
  },
  plugins: [],
};

