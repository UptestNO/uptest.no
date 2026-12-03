/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
      "./_layouts/**/*.html",
      "./_includes/**/*.html",
      "./*.html",
      "./home.js",
      "./!(node_modules|_site|vendor|.bundle|.jekyll-cache)/**/*.{html,md}"
    ],
    theme: {
      extend: {
        colors: {
          brand: {
            50:  '#edf8fb',
            100: '#d2eef6',
            200: '#a3dce9',
            300: '#64c2d8',
            400: '#2ea5c2',
            500: '#1687a5',
            600: '#0f708b',
            700: '#0c5c74',
            800: '#0e495c',
            900: '#0d3746',
            950: '#07222c',
          }
        },
        fontFamily: {
          sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        }
      }
    },
    plugins: [],
  }