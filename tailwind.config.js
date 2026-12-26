// WHY: colors are NOT hard-coded here. Each semantic name (bg, surface, fg, primary...) points at a CSS variable
// that <ThemeProvider> sets for the active scheme. So `bg-surface` is correct in light AND dark mode with no
// `dark:` prefixes scattered through the codebase. Re-theming = edit theme/tokens.js, nothing else.
const nativewind = require('nativewind/preset');
const { light, radii } = require('./theme/tokens');

const colors = Object.fromEntries(
  Object.keys(light).map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './features/**/*.{ts,tsx}'],
  presets: [nativewind],
  darkMode: 'class',
  theme: {
    extend: {
      colors,
      borderRadius: radii,
      fontFamily: {
        sans: ['PlusJakartaSans_400Regular'],
        jakartaMedium: ['PlusJakartaSans_500Medium'],
        jakartaSemiBold: ['PlusJakartaSans_600SemiBold'],
        jakartaBold: ['PlusJakartaSans_700Bold'],
        jakartaExtraBold: ['PlusJakartaSans_800ExtraBold'],
      },
    },
  },
  plugins: [],
};
