/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pastel: {
          sky: '#7EC8E3',
          'sky-light': '#E2F4FC',
          'sky-deep': '#4A9FC2',
          lavender: '#BFA2DB',
          'lavender-light': '#F1E8FA',
          'lavender-deep': '#8B68B0',
          butter: '#FFE082',
          'butter-light': '#FFF8DB',
          'butter-deep': '#D9A726',
          peach: '#FFB399',
          'peach-light': '#FFEDE6',
          'peach-deep': '#E07A5B',
          mint: '#9DE0C5',
          'mint-light': '#E6F9F1',
          cream: '#FFFDF8',
          ink: '#3B3447',
          'ink-soft': '#6E667D',
        },
      },
      fontFamily: {
        display: ['"Fredoka"', '"Nunito"', 'ui-rounded', 'system-ui', 'sans-serif'],
        sans: ['"Nunito"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        kawaii: '0 6px 0 0 rgba(59, 52, 71, 0.08)',
        'kawaii-sm': '0 4px 0 0 rgba(59, 52, 71, 0.08)',
        'kawaii-press': '0 2px 0 0 rgba(59, 52, 71, 0.12)',
        'kawaii-glow': '0 12px 28px -8px rgba(191, 162, 219, 0.45)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pop: {
          '0%': { transform: 'scale(0.92)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        floaty: 'floaty 3.6s ease-in-out infinite',
        pop: 'pop 0.24s ease-out',
      },
    },
  },
  plugins: [],
};
