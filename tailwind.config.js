/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'display': ['Playfair Display', 'serif'],
        'body': ['DM Sans', 'sans-serif'],
      },
      colors: {
        'brand': {
          50: '#fdf8f6',
          100: '#f2e8e5',
          200: '#eaddd7',
          300: '#d5c4bc',
          400: '#b8a196',
          500: '#9d7d73',
          600: '#8b6b61',
          700: '#73564e',
          800: '#5f4842',
          900: '#4e3b36',
        }
      }
    },
  },
  plugins: [],
}
