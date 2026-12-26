export type TokenName =
  | 'bg' | 'header' | 'surface' | 'surface-alt' | 'fg' | 'muted' | 'border'
  | 'primary' | 'primary-fg' | 'accent' | 'danger' | 'success' | 'metallic';

export const palette: {
  background: string; header: string; surface: string; border: string; metallic: string;
  primary: string; text: string; muted: string; success: string;
};
export const light: Record<TokenName, string>;
export const dark: Record<TokenName, string>;
export const radii: Record<string, string>;
export const spacing: { screen: number; gutter: number };
