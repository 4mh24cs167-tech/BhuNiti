/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bhuniti: {
          primary: '#0B3D2E',
          deep: '#061C16',
          secondary: '#145C43',
          emerald: '#1F8A5B',
          accent: '#78E08F',
          bright: '#B7F34A',
          mint: '#DDF8E8',
          muted: '#A9B9B1',
          glassDark: 'rgba(6, 28, 22, 0.72)',
          glassLight: 'rgba(255,255,255,0.72)',
          border: 'rgba(120,224,143,0.20)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Merriweather', 'serif'],
      },
    },
  },
  plugins: [],
}
