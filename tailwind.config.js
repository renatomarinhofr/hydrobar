/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#0f0f0f",
        "bg-secondary": "#1a1a1a",
        "bg-card": "#222222",
        "border-subtle": "#2a2a2a",
        "text-primary": "#f5f5f5",
        "text-secondary": "#888888",
        accent: "#3b82f6",
        "accent-hover": "#2563eb",
        success: "#22c55e",
        warning: "#f59e0b",
        destructive: "#ef4444",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "8px",
        input: "6px",
      },
    },
  },
  plugins: [],
};
