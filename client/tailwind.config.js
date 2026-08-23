/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Atlas Design System
        atlas: {
          bg: '#000000',
          surface: '#0A0A0A',
          'surface-elevated': '#111111',
          'surface-high': '#161616',
          border: '#27272A',
          'border-subtle': '#1C1C1F',
          'border-bright': '#3F3F46',
          'text-primary': '#FAFAFA',
          'text-secondary': '#A1A1AA',
          'text-muted': '#71717A',
          'text-subtle': '#52525B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        lg: '16px',
        xl: '20px',
      },
      fontSize: {
        'hero-sm': ['48px', { lineHeight: '0.97', letterSpacing: '-0.03em' }],
        'hero': ['60px', { lineHeight: '0.97', letterSpacing: '-0.03em' }],
        'hero-lg': ['72px', { lineHeight: '0.95', letterSpacing: '-0.03em' }],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-up': 'fadeUp 0.6s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'grid-subtle': `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
      },
      backgroundSize: {
        'grid': '48px 48px',
      },
      boxShadow: {
        'glow-sm': '0 0 40px rgba(255,255,255,0.03)',
        'glow': '0 0 80px rgba(255,255,255,0.04)',
        'glow-lg': '0 0 160px rgba(255,255,255,0.05)',
        'card': '0 1px 3px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.04) inset',
        'card-hover': '0 4px 16px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.06) inset',
        'btn-primary': '0 1px 3px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.1) inset',
        'btn-primary-hover': '0 4px 12px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.12) inset',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
