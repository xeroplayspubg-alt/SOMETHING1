/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Use 'class' to manually toggle dark mode
  theme: {
    extend: {
      colors: {
        // Redefined primary accent color for a cohesive theme
        primary: {
          DEFAULT: '#34D399', // A vibrant mint green
          light: '#3fcc73ff', // Lighter shade for gradients or subtle accents
          dark: '#059669', // Darker shade for gradients or hover states
        },
        // legacy/alias names used across components
        'mint-green': {
          DEFAULT: '#34D399',
          light: '#6EE7B7',
          dark: '#059669'
        },
        'secondary-accent': '#90BCE8', // Renamed your 'pastel-blue' for alternative accents

        // Refined gray palette for a richer dark mode experience
        gray: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937', // Slightly darker than default Tailwind gray-800 for card backgrounds
          900: '#111827', // Slightly darker than default Tailwind gray-900 for main app background
        },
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
        typing: { // Kept for animated character
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        // Adding float for the animated character's body
        float: { 
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        // Adding think-bubble for animated character
        'think-bubble': {
          '0%': { r: '1px', opacity: '1' },
          '100%': { r: '4px', opacity: '0' },
        }
      },
      animation: {
        bounceIn: 'bounceIn 0.3s ease-in-out',
        flip: 'flip 0.6s ease-in-out',
        typing: 'typing 1s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite', // Added for character idle
        'think-bubble': 'think-bubble 1.5s ease-in-out infinite', // Added for character thinking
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