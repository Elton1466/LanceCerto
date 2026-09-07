/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        surface: 'var(--surface)',
        'surface-soft': 'var(--surface-soft)',
        'surface-secondary': 'var(--surface-secondary)',
        'text-main': 'var(--text-main)',
        'text-muted': 'var(--text-muted)',
        primary: 'var(--primary)',
        'accent-blue': 'var(--accent-blue)',
        'accent-green': 'var(--accent-green)',
        hairline: 'var(--border-color)',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"SF Pro Display"',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif'
        ],
      },
      borderRadius: {
        '3xl': '24px',
        '2xl': '18px',
        'xl': '14px',
        'lg': '10px',
        'md': '8px',
        'sm': '6px',
        'full': '9999px',
      },
    },
  },
  plugins: [],
}
