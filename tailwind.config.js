/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        space: {
          DEFAULT: '#07070F',
          light: '#0D0D1A',
          card: '#111120',
          border: 'rgba(255,255,255,0.07)',
        },
        violet: {
          DEFAULT: '#7C6FF7',
          light: '#A78BFA',
          dark: '#5B50E8',
          dim: 'rgba(124,111,247,0.15)',
          glow: 'rgba(124,111,247,0.35)',
        },
        mint: {
          DEFAULT: '#00D4A0',
          light: '#34EAB9',
          dark: '#00A880',
          dim: 'rgba(0,212,160,0.15)',
        },
        coral: {
          DEFAULT: '#FF6B6B',
          light: '#FF8E8E',
          dark: '#E54B4B',
          dim: 'rgba(255,107,107,0.15)',
        },
        amber: {
          DEFAULT: '#F59E0B',
          light: '#FCD34D',
          dark: '#D97706',
          dim: 'rgba(245,158,11,0.15)',
        },
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'scan': 'scan 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%': { top: '0%', opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { top: '100%', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 25%, rgba(255,255,255,0.08) 50%, transparent 75%)',
      },
    },
  },
  plugins: [],
}
