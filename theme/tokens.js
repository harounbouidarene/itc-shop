// Single source of truth for the design language. Plain CommonJS on purpose: tailwind.config.js (Node) and the
// app (Metro) both import this file, and Node cannot import .ts without a loader.
// Values are space-separated RGB triplets so Tailwind can apply opacity: `bg-primary/20`.
const palette = {
  background: '#0B0B0B',
  header: '#000000',
  surface: '#1A1A1A',
  border: '#2E2E2E',
  metallic: '#5A5A5A',
  primary: '#E62410',
  text: '#FFFFFF',
  muted: '#A0A0A0',
  success: '#229664',
};
const triplet = (hex) => hex.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16)).join(' ');

const dark = {
  bg: triplet(palette.background),
  header: triplet(palette.header),
  surface: triplet(palette.surface),
  'surface-alt': triplet('#252525'),
  fg: triplet(palette.text),
  muted: triplet(palette.muted),
  border: triplet(palette.border),
  metallic: triplet(palette.metallic),
  primary: triplet(palette.primary),
  'primary-fg': triplet(palette.text),
  accent: triplet(palette.primary),
  danger: triplet(palette.primary),
  success: triplet(palette.success),
};

const light = {
  bg: triplet('#F5F5F5'),
  header: triplet('#FFFFFF'),
  surface: triplet('#FFFFFF'),
  'surface-alt': triplet('#EBEBEB'),
  fg: triplet('#171717'),
  muted: triplet('#666666'),
  border: triplet('#D5D5D5'),
  metallic: triplet('#858585'),
  primary: triplet(palette.primary),
  'primary-fg': triplet('#FFFFFF'),
  accent: triplet(palette.primary),
  danger: triplet('#C91E10'),
  success: triplet('#178A59'),
};

const radii = { sm: '8px', md: '12px', lg: '16px', xl: '22px', '2xl': '28px' };
const spacing = { screen: 16, gutter: 12 };

module.exports = { palette, light, dark, radii, spacing };
