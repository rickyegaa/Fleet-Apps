/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        base: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E7ECF2',
          300: '#D7DEE7',
          800: '#475569',
          900: '#0F172A',
          950: '#020617',
        },
        brand: {
          50: '#EEF4FF',
          100: '#DCE8FF',
          400: '#5B9DF9',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
        teal: {
          50: '#ECFDF5',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
        },
        amber: {
          50: '#FFF7ED',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
        },
        violet: {
          50: '#F5F3FF',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        danger: {
          50: '#FEF2F2',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.06)',
        cardHover: '0 2px 4px rgba(15, 23, 42, 0.06), 0 8px 24px rgba(15, 23, 42, 0.10)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
