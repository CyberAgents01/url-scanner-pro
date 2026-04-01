/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#050a0f',
          panel: '#08121c',
          blue: '#00d4ff',
          purple: '#a855f7',
          green: '#00ff88',
          red: '#ff3366',
          yellow: '#ffcc00',
        },
      },
      fontFamily: {
        mono: ['"Share Tech Mono"', 'monospace'],
        display: ['"Orbitron"', 'monospace'],
        body: ['"Exo 2"', 'sans-serif'],
        heading: ['"Russo One"', 'sans-serif'],
        terminal: ['"JetBrains Mono"', 'monospace'],
        futuristic: ['"Audiowide"', 'cursive'],
        impact: ['"Bebas Neue"', 'cursive'],
        elegant: ['"Poiret One"', 'cursive'],
        tech: ['"Iceberg"', 'cursive'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'blink': 'blink 1s step-end infinite',
        'fade-up': 'fadeUp 0.8s ease forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%,100%': { boxShadow: '0 0 8px rgba(0,212,255,0.4)' },
          '50%': { boxShadow: '0 0 20px rgba(0,212,255,0.8)' },
        },
        blink: {
          '0%,100%': { opacity: 1 },
          '50%': { opacity: 0 },
        },
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(24px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
