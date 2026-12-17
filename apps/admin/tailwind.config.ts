import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FCF8F2',
          100: '#F7EDE0',
          200: '#EBDCCF',
          500: '#FFFFFF',
          600: '#C2181B',
          700: '#9E0B0F',
          900: '#7A070A',
        },
        gold: {
          400: '#E5A922',
          500: '#D4941A',
        },
      },
    },
  },
  plugins: [],
};

export default config;
