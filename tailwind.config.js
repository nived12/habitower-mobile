/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // DESIGN_SYSTEM: Clay palette only
        'background-clean': '#F0F4F8',
        surface: '#FFFFFF',
        'original-purple': '#8B5CF6',
        primary: '#8B5CF6',
        'primary-dark': '#6D28D9',
        'rose-red': '#FF4D6D',
        'rose-dark': '#E11D48',
        'success-green': '#10B981',
        'clay-shadow': '#E2E8F0',
        'text-primary': '#1E293B',
        'text-muted': '#94A3B8',
      },
    },
  },
  plugins: [],
};
