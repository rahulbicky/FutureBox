/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080F24',
          900: '#0D162B',
          800: '#151F38',
          700: '#1E2949',
        },
        brand: {
          purple: '#8B5CF6',
          indigo: '#6366F1',
          cyan: '#22D3EE',
          emerald: '#34D399',
          amber: '#FBBF24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-purple': '0 0 28px -6px rgba(139, 92, 246, 0.45)',
        'glow-cyan': '0 0 28px -6px rgba(34, 211, 238, 0.4)',
        'glow-emerald': '0 0 24px -6px rgba(52, 211, 153, 0.35)',
      },
    },
  },
  plugins: [],
};
