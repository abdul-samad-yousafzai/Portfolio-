import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#040b1f', 900: '#071633', 800: '#0b2148', 700: '#12306a' },
        electric: { 400: '#38bdf8', 500: '#0ea5e9', 600: '#2563eb' },
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { glow: '0 0 40px rgba(14,165,233,.25)' },
    },
  },
  plugins: [],
};
export default config;
