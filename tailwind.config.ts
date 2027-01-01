import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tugasin: {
          blue: 'var(--color-primary)',
          'light-blue': '#A2D6FD',
          periwinkle: '#9DB3F2',
          lavender: '#CDCFF6',
          yellow: '#FCCE8E',
          peach: '#F9E4DB',
          navy: '#182058',
          white: '#FDFCFD',
          // Dark mode pastel navy palette
          'dm-bg': '#171C33',
          'dm-surface': '#1F2644',
          'dm-elevated': '#273054',
          'dm-border': '#343F6A',
          'dm-text': '#E8ECFA',
          'dm-muted': '#AAB4DA',
        },
      },
      fontFamily: {
        sans: ['"Nunito Sans"', '"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Nunito Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        soft: '0 8px 24px -6px rgba(24, 32, 88, 0.08), 0 2px 6px -2px rgba(24, 32, 88, 0.04)',
        'soft-lg': '0 14px 36px -10px rgba(24, 32, 88, 0.12), 0 4px 12px -4px rgba(118, 181, 252, 0.18)',
        kawaii: '0 4px 0 rgba(24, 32, 88, 0.10)',
        'kawaii-dark': '0 4px 0 rgba(10, 14, 32, 0.45)',
      },
    },
  },
  plugins: [],
} satisfies Config;
