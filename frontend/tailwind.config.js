/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: "#050508",
        darkSurface: "#0c0c14",
        darkBorder: "#181826",
        darkCard: "#11111d",
        sentimentSatisfied: "#10b981",
        sentimentNeutral: "#64748b",
        sentimentFrustrated: "#f59e0b",
        sentimentAngry: "#ef4444",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
