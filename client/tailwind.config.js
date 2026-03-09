/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0A0A0F',
        surface: '#111118',
        elevated: '#18181F',
        hover: '#1E1E28',
        accent: {
          DEFAULT: '#6C63FF',
          hover: '#7D75FF',
          muted: 'rgba(108,99,255,0.15)',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.07)',
          strong: 'rgba(255,255,255,0.12)',
        },
        'text-primary': '#F0F0F5',
        'text-secondary': '#8B8B9E',
        'text-muted': '#5A5A70',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
        'status-draft': '#5A5A70',
        'status-approved': '#3B82F6',
        'status-scheduled': '#F59E0B',
        'status-published': '#22C55E',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      fontSize: {
        h1: ['32px', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        h2: ['24px', { lineHeight: '1.3', letterSpacing: '-0.02em' }],
        h3: ['20px', { lineHeight: '1.4', letterSpacing: '-0.02em' }],
        h4: ['16px', { lineHeight: '1.5', letterSpacing: '-0.02em' }],
        body: ['14px', { lineHeight: '1.6' }],
        meta: ['13px', { lineHeight: '1.5' }],
      },
      borderRadius: {
        card: '12px',
        button: '6px',
        badge: '5px',
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
        'fade-in': 'fadeIn 150ms ease-out',
        'slide-right': 'slideRight 200ms ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideRight: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
