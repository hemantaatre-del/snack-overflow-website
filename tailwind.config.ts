import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#FFF7E6', deep: '#FBEBC8' },
        ink: '#2A2118',
        brand: { DEFAULT: '#EC6A12', dark: '#C9540A' },
        leaf: { DEFAULT: '#2E7D4F', dark: '#1F5E3A', soft: '#E3F1E7' },
        sun: { DEFAULT: '#FFC83D', soft: '#FFF0BF' },
        gold: '#C27F0A',
      },
      fontFamily: { display: ['var(--font-display)', 'sans-serif'], body: ['var(--font-body)', 'system-ui', 'sans-serif'] },
      borderRadius: { blob: '2rem 2.75rem 2rem 2.75rem' },
    },
  },
  plugins: [],
} satisfies Config;
