/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        telemetry: {
          darkest: '#05080F',
          bg: '#070B14',
          panel: '#0E1525',
          panelLighter: '#141E34',
          panelHover: '#17233D',
          border: '#1E293B',
          borderLight: '#334155',
          crimson: '#F43F5E',
          emerald: '#10B981',
          amber: '#F59E0B',
          sky: '#38BDF8',
          violet: '#8B5CF6',
        },
        platforms: {
          swiggy: '#F97316',
          zomato: '#EF4444',
          uber: '#38BDF8',
          ola: '#10B981',
          rapido: '#F59E0B',
          porter: '#D97706',
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s infinite linear',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.9' },
        }
      }
    },
  },
  plugins: [],
}
