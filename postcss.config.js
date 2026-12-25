/** Tailwind v3 is wired through PostCSS directly (Astro picks this up
 *  automatically) instead of @astrojs/tailwind, whose peer range stops at
 *  Astro 5 while this repo runs Astro 7. */
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
