/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#c2410c',
          dark: '#9a3412',
          light: '#fed7aa',
        },
      },
    },
  },
  plugins: [],
};
