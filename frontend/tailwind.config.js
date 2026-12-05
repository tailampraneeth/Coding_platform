/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // We will create a rich, premium color scheme with violet/indigo accents
        dark: {
          bg: '#0B0F19',
          card: '#161F30',
          border: '#23354E',
          text: '#F3F4F6',
          muted: '#9CA3AF'
        },
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          505: '#8b5cf6', // Indigo primary
          500: '#6366f1', // Indigo standard
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
