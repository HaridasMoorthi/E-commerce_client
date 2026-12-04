/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        atelier: {
          ivory: '#FAF8F4',
          cream: '#F3EFE6',
          obsidian: '#121316',
          brass: '#9A7738',
          brassLight: '#D8BD82',
          stone: '#E5DFD3',
          espresso: '#26211D',
          oxblood: '#4A121F',
          muted: '#645E56'
        },
        nykaa: {
          pink: '#9A7738',
          darkPink: '#7A5C24',
          lightPink: '#FAF8F4',
          gold: '#C5A059',
          dark: '#121316',
          charcoal: '#26211D',
          border: '#E5DFD3',
          subtext: '#645E56'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        display: ['Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        cinzel: ['Cinzel', 'serif']
      },
      aspectRatio: {
        '3/4': '3 / 4',
      }
    },
  },
  plugins: [],
}
