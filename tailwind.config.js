/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        comic: ['"Fredoka"', '"Nunito"', '"Comic Sans MS"', 'ui-rounded', 'system-ui', 'sans-serif'],
        print: ['"Andika"', '"Lexend"', '"Nunito"', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        comic: '4px 4px 0px #1e293b',
        'comic-sm': '2px 2px 0px #1e293b',
        'comic-lg': '6px 6px 0px #1e293b',
      },
      animation: {
        'bounce-soft': 'bounceSoft 1.8s ease-in-out infinite',
        'wiggle': 'wiggle 0.45s ease-in-out',
        'pop': 'pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-5deg)' },
          '75%': { transform: 'rotate(5deg)' },
        },
        pop: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
