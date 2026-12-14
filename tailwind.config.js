/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        /* Tailwind's own slate 400–600 do not clear WCAG AA on this palette.
           Measured against the lightest surface the site actually paints
           (--surface-3 over --bg-raised, and --bg-elevated itself), stock
           slate-500 lands at 3.07:1 and slate-600 at 1.93:1 — and both are
           used for real text: dates, captions, the `//` annotations.

           The scale is shifted up one rung rather than recoloured, so the
           three muted steps stay visually distinct and every one of them
           clears 4.5:1 on the worst background:

             400  #c8beb1   7.14:1
             500  #b8b0a5   5.71:1   (Tailwind's old 400)
             600  #a69a8e   4.58:1

           There is no room for a fourth step below this: on a background
           this dark, anything dimmer than 600 fails AA for body text. */
        slate: {
          400: "#c8beb1",
          500: "#b8b0a5",
          600: "#a69a8e",
        },
        midnight: "#141211",
        "midnight-light": "#221e1b",
        "midnight-deep": "#0b0b0b",
        accent: "#ff8b62",
        "neon-cyan": "#ff8b62",
        "neon-green": "#e1d4c1",
        "neon-magenta": "#e9b3a0",
      },
      fontFamily: {
        heading: ['Inter', 'system-ui', 'sans-serif'],
        code: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 15px rgba(255,139,98,0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(255,139,98,0.6)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease forwards',
        'fade-in': 'fade-in 0.5s ease forwards',
        blink: 'blink 1s step-end infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
      },
      backgroundSize: {
        '200%': '200% 100%',
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#e6ddd0',
            a: {
              color: '#ff8b62',
              '&:hover': { color: '#ffab8e' },
            },
            h1: { color: '#f2ece2' },
            h2: { color: '#f2ece2' },
            h3: { color: '#f2ece2' },
            h4: { color: '#f2ece2' },
            strong: { color: '#f2ece2' },
            code: { color: '#ff8b62' },
            blockquote: { color: '#d3c7b9' },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

