/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        app: 'rgb(var(--bg-app) / <alpha-value>)',
        card: 'rgb(var(--bg-card) / <alpha-value>)',
        muted: 'rgb(var(--bg-muted) / <alpha-value>)',
        ink: 'rgb(var(--text-main) / <alpha-value>)',
        subink: 'rgb(var(--text-muted) / <alpha-value>)',
        accent: 'rgb(var(--accent-primary) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',
        done: 'rgb(var(--status-done) / <alpha-value>)',
        active: 'rgb(var(--status-active) / <alpha-value>)',
        subtle: 'rgb(var(--border-subtle) / <alpha-value>)',
      },
    },
  },
  plugins: [],
};