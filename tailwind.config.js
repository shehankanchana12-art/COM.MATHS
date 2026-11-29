/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/index.html', './app/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sinhala: ['"Noto Sans Sinhala"', 'system-ui', 'sans-serif'],
        serifSi: ['"Abhaya Libre"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: { 900: '#0b1120', 800: '#111a2e', 700: '#182238', 600: '#22304d' },
        ember: '#f59e0b',
        lotus: '#e11d48',
        teal: '#14b8a6',
      },
      boxShadow: { glow: '0 0 0 1px rgba(245,158,11,.25), 0 12px 40px -12px rgba(245,158,11,.35)' },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { rise: 'rise .3s ease-out both' },
    },
  },
  plugins: [],
};
