/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agent: {
          profit: '#3b82f6', // blue
          ethics: '#10b981', // green
          pr: '#a855f7',     // purple
          legal: '#06b6d4',  // cyan
          risk: '#f97316',   // orange
          human: '#6b7280',  // gray
        }
      }
    },
  },
  plugins: [],
}
