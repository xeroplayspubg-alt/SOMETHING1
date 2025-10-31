/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // or 'media' or 'class'
  theme: {
    extend: {
      colors: {
        'light-bg': '#F7F9FC',
        'dark-bg': '#1A202C',
        'mint-green': '#A2E4B8',
        'pastel-blue': '#A7C7E7',
        'primary': '#4F46E5',
        'secondary': '#A2E4B8',
      },
      keyframes: {
        bounceIn: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
        },
        flip: {
          'from': { transform: 'rotateY(0deg)' },
          'to': { transform: 'rotateY(180deg)' },
        },
        typing: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        }
      },
      animation: {
        bounceIn: 'bounceIn 0.3s ease-in-out',
        flip: 'flip 0.6s ease-in-out',
        typing: 'typing 1s ease-in-out infinite'
      },
      perspective: {
        '1000': '1000px',
      },
      transformStyle: {
        '3d': 'preserve-3d',
      },
      backfaceVisibility: {
        'hidden': 'hidden',
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      addUtilities({
        '.transform-style-3d': {
          'transform-style': 'preserve-3d',
        },
        '.perspective-1000': {
          'perspective': '1000px',
        },
        '.backface-hidden': {
          'backface-visibility': 'hidden',
        },
         '.rotate-y-180': {
          'transform': 'rotateY(180deg)',
        },
      })
    }
  ],
}