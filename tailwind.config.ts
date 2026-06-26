import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1C1B19',
        stone: {
          50: '#FBF9F6',
          100: '#F3EFE8',
          200: '#E6E0D4',
          300: '#D2C9B6',
        },
        forest: {
          50: '#EAF1EE',
          100: '#CFE0D8',
          400: '#2F6B5C',
          500: '#1F5247',
          600: '#163B33',
          700: '#102C26',
        },
        amber: {
          400: '#E8A33D',
          500: '#D98E2A',
          600: '#B8741E',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
      },
    },
  },
  plugins: [],
}

export default config
