import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 25px 80px rgba(99, 102, 241, 0.18)',
      },
      colors: {
        surface: '#13131a',
        surfaceStrong: '#171724',
        surfaceMuted: '#0d0d13',
        border: '#1e1e2e',
        accent: '#6366f1',
      },
      animation: {
        fadeUp: 'fadeUp 0.75s ease both',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
