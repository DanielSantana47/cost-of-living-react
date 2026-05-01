/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:        '#07101F',
        card:      '#0C1828',
        elevated:  '#112035',
        hi:        '#172840',
        hover:     '#1D3050',
        border:    '#162336',
        border2:   '#1E3050',
        cyan:      '#00D4FF',
        'cyan-dim':'#00A3C7',
        amber:     '#F5A623',
        'amber-dim':'#C8851A',
        green:     '#22D3A5',
        red:       '#FF5757',
        purple:    '#A78BFA',
        't1':      '#EDF4FF',
        't2':      '#7DA4C8',
        't3':      '#3D5C7A',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['DM Mono', 'monospace'],
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition:  '400px 0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(0,212,255,.3)' },
          '50%':      { boxShadow: '0 0 0 6px transparent' },
        },
        spin: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-up':    'fadeUp .45s ease both',
        'shimmer':    'shimmer 1.4s infinite',
        'pulse-glow': 'pulseGlow 2s infinite',
        'spin-slow':  'spin .7s linear infinite',
      },
    },
  },
  plugins: [],
}
