import type { Config } from 'tailwindcss';

// Colors resolve to the theme tokens in app/globals.css, so components never branch on theme.
const channels = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}', './data/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: channels('canvas'),
        fg: channels('fg'),
        'fg-muted': channels('fg-muted'),
        accent: channels('accent'),
        glass: 'var(--glass)',
        'glass-strong': 'var(--glass-strong)',
        stroke: 'var(--stroke)'
      },
      borderRadius: {
        tile: '20px',
        inner: '12px'
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)'
      },
      fontFamily: {
        sans: ['var(--font-archivo)', 'Segoe UI', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
};

export default config;
