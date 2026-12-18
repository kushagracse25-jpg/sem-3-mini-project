/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      colors: {
        obsidian: '#0A0A0A',
        accent: {
          DEFAULT: '#FF6A1A',
          glow: '#FF8A3D',
          deep: '#E84A00',
          rust: '#7A2A10',
        },
        status: {
          approved: '#3DDC97',
          pending: '#FFC145',
          rejected: '#FF5A5F',
        },
      },
      borderRadius: {
        glass: '28px',
      },
    },
  },
  plugins: [],
};
