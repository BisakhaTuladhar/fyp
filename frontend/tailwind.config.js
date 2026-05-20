/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx,mdx}',
    './pages/**/*.{js,jsx,mdx}',
    './components/**/*.{js,jsx,mdx}',
    './src/**/*.{js,jsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FDFCFA',
          100: '#F9F4F0',
          500: '#EAD2C8',
          600: '#E1C4B7', // Dusty Rose/Beige for Buttons and Badges
          700: '#C2A394', // Hover states
          900: '#68544C',
        },
        secondary: {
          50: '#FCFAF5',
          100: '#FDF1E4',
          500: '#D2C1AF',
          600: '#BCA893', // Muted earthy tones
          700: '#8A7662',
          900: '#4A3C33',
        },
        background: '#FCF9F3', // The overarching glowing pale cream canvas
        surface: '#F4ECE4', // The subtly deeper beige for the feature cards
        textMain: '#362E2A', // Deep earthen taupe/charcoal for headings and body
        textMuted: '#796B63', // Soft muted ash for secondary text
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.75rem',
        xl: '1rem',
      },
      boxShadow: {
        subtle: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        floating: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
};
