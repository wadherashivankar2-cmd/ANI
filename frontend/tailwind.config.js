/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        // ── Primary brand: Deep Violet ──────────────────────
        brand: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        // ── Accent: Cyan ────────────────────────────────────
        accent: {
          50:  '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
          950: '#0a3341',
        },
        // ── Surface: Deep Space ─────────────────────────────
        surface: {
          50:  '#f0f0ff',
          100: '#e0e0ff',
          200: '#c4c4e8',
          300: '#9898c8',
          400: '#6b6ba0',
          500: '#4a4a7a',
          600: '#2e2e5a',
          700: '#1a1a38',
          800: '#0f0f22',
          900: '#08081a',
          950: '#04040f',
        },
        // ── Status Colors ───────────────────────────────────
        success: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        warning: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        danger: {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      boxShadow: {
        'glow-brand':   '0 0 30px rgba(124, 58, 237, 0.4)',
        'glow-brand-lg':'0 0 60px rgba(124, 58, 237, 0.35)',
        'glow-accent':  '0 0 30px rgba(6, 182, 212, 0.4)',
        'glow-accent-lg':'0 0 60px rgba(6, 182, 212, 0.35)',
        'glow-success': '0 0 20px rgba(16, 185, 129, 0.35)',
        'card':         '0 4px 24px rgba(0, 0, 0, 0.4), 0 1px 2px rgba(0,0,0,0.6)',
        'card-hover':   '0 8px 40px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(124, 58, 237, 0.3)',
        'modal':        '0 25px 80px rgba(0, 0, 0, 0.8), 0 0 60px rgba(124, 58, 237, 0.2)',
        'inset-brand':  'inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {
        // ── Existing ──────────────────────────────────────
        'fade-in':       'fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in-up':    'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up':      'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down':    'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-left': 'slideInLeft 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in':      'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        // ── New Premium ────────────────────────────────────
        'shimmer':       'shimmer 2.2s linear infinite',
        'float':         'float 6s ease-in-out infinite',
        'glow-pulse':    'glowPulse 3s ease-in-out infinite',
        'gradient-x':    'gradientX 4s ease infinite',
        'card-enter':    'cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        'spin-slow':     'spin 3s linear infinite',
        'pulse-subtle':  'pulseSubtle 2s ease-in-out infinite',
        'border-glow':   'borderGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%':   { opacity: '0', transform: 'translateY(-12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%':   { opacity: '0', transform: 'translateX(-24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        cardEnter: {
          '0%':   { opacity: '0', transform: 'translateY(20px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.6', boxShadow: '0 0 20px rgba(124, 58, 237, 0.3)' },
          '50%':      { opacity: '1',   boxShadow: '0 0 40px rgba(124, 58, 237, 0.6)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.75' },
        },
        gradientX: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':      { backgroundPosition: '100% 50%' },
        },
        borderGlow: {
          '0%, 100%': { borderColor: 'rgba(124, 58, 237, 0.3)' },
          '50%':      { borderColor: 'rgba(124, 58, 237, 0.7)' },
        },
      },
      backdropBlur: {
        xs:  '2px',
        '2xl': '40px',
        '3xl': '60px',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      screens: {
        'xs': '375px',
      },
    },
  },
  plugins: [],
}
