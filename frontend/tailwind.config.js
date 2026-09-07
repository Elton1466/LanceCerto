/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#f0f3f5',
        surface: '#ffffff',
        primary: '#222832',
        'on-primary': '#ffffff',
        'text-main': '#222832',
        'text-muted': '#5f646c',
        accent: '#5f646c',
      },
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontWeight: {
        normal: '500',
        heading: '600',
      },
      letterSpacing: {
        tight: '-0.08px',
      },
      borderRadius: {
        sm: '4px',
        md: '10px',
        lg: '12px',
        xl: '16px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0px 16px 20px 0px rgba(0, 0, 0, 0.04)',
        elevated: '0px 16px 20px 0px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}
