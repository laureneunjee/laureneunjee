/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nzxt: {
          purple: "#7B2FBE",
          orange: "#f97316",
          green: "#22c55e",
          blue: "#2563eb",
          bg: "#f4f4f6",
        },
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"],
      },
      keyframes: {
        pulse_ring: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },
      animation: {
        pulse_ring: "pulse_ring 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
