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
        // SBB Design System 1: Cream Atmosphere
        cream: {
          DEFAULT: '#F8F3F0',
          50: '#FCFAF8',
          100: '#F8F3F0',
          200: '#EFE7E1',
          300: '#E3D8D0',
        },
        // Deep Navy & Muted Inks
        ink: {
          DEFAULT: '#00004D',
          body: '#2A2A5C',
          muted: '#5E5E80',
          subtle: '#8C8CA6',
          primary: '#0F172A',
        },
        // Surgical Brand Teal Accents
        brand: {
          50: '#EAF8F7',
          100: '#D0F0EE',
          200: '#A3E1DD',
          400: '#4FC4BE',
          500: '#20B1AA', // Accent fill & status dots only
          600: '#169790',
          700: '#0E7B75', // Primary CTA button & high-contrast text
          800: '#0B5F5B',
        },
        // 5-Tone Operational Semantic Vocabulary
        signal: {
          DEFAULT: '#FFA500',
          soft: '#FFF3DB',
          text: '#9A5B00',
        },
        good: {
          DEFAULT: '#2E9E5B',
          soft: '#E4F5EB',
          text: '#1E7A44',
        },
        bad: {
          DEFAULT: '#E5484D',
          soft: '#FDECEC',
          text: '#B8252A',
        },
        // Backward-compatible semantic surface tokens
        neutral: {
          surface: '#FFFFFF',
          ground: '#F8F3F0',
          sunk: '#F1E9E3',
          border: 'rgba(0, 0, 77, 0.08)',
          borderSubtle: 'rgba(0, 0, 77, 0.04)',
          muted: '#5E5E80',
          text: '#00004D',
          dark: '#00004D',
        },
        tone: {
          idle: {
            text: '#4B5563',
            bg: '#F3F4F6',
            border: 'rgba(0, 0, 0, 0.06)',
          },
          active: {
            text: '#0066CC',
            bg: '#E5F1FF',
            border: '#CCE4FF',
          },
          attention: {
            text: '#C26100',
            bg: '#FFF5E5',
            border: '#FFE6BF',
          },
          done: {
            text: '#1B7F37',
            bg: '#EAF7EE',
            border: '#C7EDCF',
          },
          alert: {
            text: '#D73322',
            bg: '#FDF0EE',
            border: '#FBD2CD',
          },
        },
      },
      borderRadius: {
        card: '1.5rem',      // 24px: Standard floating cards
        tile: '1rem',        // 16px: List items, dialogs
        btn: '0.75rem',      // 12px: Standard buttons
        pill: '9999px',
      },
      fontSize: {
        '3xs': ['9px', '12px'],
        '2xs': ['10px', '14px'],
        xs: ['11px', '16px'],
        sm: ['13px', '18px'],
        base: ['15px', '22px'],
        lg: ['18px', '26px'],
        xl: ['22px', '30px'],
        '2xl': ['28px', '36px'],
        '3xl': ['36px', '44px'],
        '4xl': ['44px', '52px'],
        '5xl': ['54px', '62px'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 77 / .05)',
        rest: '0 1px 3px rgba(0,0,77,.06), 0 0 0 1px rgba(0,0,77,.04)',
        raise: '0 4px 10px rgba(0,0,77,.08), 0 0 0 1px rgba(0,0,77,.04)',
        lift: '0 10px 20px rgba(0,0,77,.14), 0 0 0 1px rgba(0,0,77,.04)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro Display"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', 'Inter', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
