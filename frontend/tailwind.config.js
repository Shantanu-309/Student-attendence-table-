/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Poppins", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card:
          "0 4px 24px -4px rgba(99, 102, 241, 0.12), 0 8px 32px -8px rgba(15, 23, 42, 0.08)",
        "card-hover":
          "0 12px 40px -8px rgba(99, 102, 241, 0.18), 0 16px 48px -12px rgba(15, 23, 42, 0.1)",
        glow: "0 0 0 1px rgba(99, 102, 241, 0.08), 0 4px 20px rgba(99, 102, 241, 0.06)",
      },
      animation: {
        "fade-in": "fadeIn 0.35s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
