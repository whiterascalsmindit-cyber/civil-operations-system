/** @type {import('tailwindcss').Config} */
export default {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design Knowledge Base: Structure is neutral, colour is signal
        neutral: {
          surface: '#FFFFFF',
          ground: '#F9FAFB',
          sunk: '#F3F4F6',
          border: '#E5E7EB',
          borderSubtle: '#F3F4F6',
          muted: '#6B7280',
          text: '#111827',
          dark: '#0F172A',
        },
        // The 5 Status Tones (Single Vocabulary)
        tone: {
          idle: {
            text: '#64748B',
            bg: '#F8FAFC',
            border: '#E2E8F0',
          },
          active: {
            text: '#1D4ED8',
            bg: '#EFF6FF',
            border: '#BFDBFE',
          },
          attention: {
            text: '#B45309',
            bg: '#FFFBEB',
            border: '#FDE68A',
          },
          done: {
            text: '#047857',
            bg: '#ECFDF5',
            border: '#A7F3D0',
          },
          alert: {
            text: '#B91C1C',
            bg: '#FEF2F2',
            border: '#FECACA',
          },
        },
      },
      borderRadius: {
        tile: '14px',
        card: '20px',
        pill: '9999px',
      },
      fontSize: {
        '2xs': ['10px', '14px'],
        xs: ['11px', '16px'],
        sm: ['13px', '18px'],
        base: ['15px', '22px'],
        lg: ['18px', '26px'],
        xl: ['22px', '30px'],
        '2xl': ['28px', '36px'],
        '3xl': ['36px', '44px'],
      },
      boxShadow: {
        rest: '0 1px 3px rgba(0, 0, 0, 0.06)',
        raise: '0 4px 10px rgba(0, 0, 0, 0.10)',
        lift: '0 10px 20px rgba(0, 0, 0, 0.16)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
