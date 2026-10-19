import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';
import typography from '@tailwindcss/typography';

// Ported from the enter.pro front design system. The tokens themselves live in
// src/styles/global.css as CSS custom properties, keyed off `<html data-sky>`;
// this config only teaches Tailwind the semantic names that resolve to them.
// `darkMode` targets the night sky so `dark:` utilities track the palette.
export default {
  darkMode: ['class', '[data-sky="night"]'],
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  prefix: '',
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
          foreground: 'hsl(var(--secondary-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
          foreground: 'hsl(var(--destructive-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
          foreground: 'hsl(var(--accent-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover) / <alpha-value>)',
          foreground: 'hsl(var(--popover-foreground) / <alpha-value>)',
        },
        card: {
          DEFAULT: 'hsl(var(--card) / <alpha-value>)',
          foreground: 'hsl(var(--card-foreground) / <alpha-value>)',
        },
        // The sky itself, as semantic tokens. `sky.ink` is the only text colour
        // allowed directly on top of a sky gradient.
        sky: {
          DEFAULT: 'hsl(var(--sky-mid) / <alpha-value>)',
          top: 'hsl(var(--sky-top) / <alpha-value>)',
          mid: 'hsl(var(--sky-mid) / <alpha-value>)',
          horizon: 'hsl(var(--sky-horizon) / <alpha-value>)',
          ground: 'hsl(var(--sky-ground) / <alpha-value>)',
          ink: 'hsl(var(--sky-ink) / <alpha-value>)',
          'ink-muted': 'hsl(var(--sky-ink-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        display: 'var(--font-display)',
      },
      // Modular scale. Every step is fluid so the guide is comfortable on a
      // phone held outdoors and generous on a large screen.
      fontSize: {
        micro: ['0.8125rem', { lineHeight: '1.45', letterSpacing: '0.08em' }],
        small: ['0.9375rem', { lineHeight: '1.55' }],
        body: ['1.0625rem', { lineHeight: '1.65' }],
        lede: ['clamp(1.0625rem, 1.5vw, 1.25rem)', { lineHeight: '1.6' }],
        section: ['clamp(1.5rem, 2.6vw, 2rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        title: ['clamp(1.875rem, 4vw, 3rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        display: ['clamp(2.75rem, 8vw, 5.5rem)', { lineHeight: '0.96', letterSpacing: '-0.03em' }],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 0.25rem)',
        sm: 'calc(var(--radius) - 0.375rem)',
        xl: 'calc(var(--radius) + 0.5rem)',
        '2xl': 'calc(var(--radius) + 1.25rem)',
      },
      boxShadow: {
        elev1: 'var(--shadow-1)',
        elev2: 'var(--shadow-2)',
        elev3: 'var(--shadow-3)',
      },
      maxWidth: {
        prose: '38rem',
        shell: 'var(--shell)',
        'shell-wide': 'var(--shell-wide)',
      },
      spacing: {
        header: 'var(--header-h)',
      },
    },
  },
  plugins: [tailwindcssAnimate, typography],
} satisfies Config;
