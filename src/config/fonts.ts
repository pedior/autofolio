export interface Font {
  id: string;
  name: string;
  family: string;
  category: 'sans' | 'serif' | 'display' | 'mono';
  googleFont: string;
}

export const fonts: Font[] = [
  {
    id: 'inter',
    name: 'Inter',
    family: '"Inter", sans-serif',
    category: 'sans',
    googleFont: 'Inter:wght@400;500;600;700',
  },
  {
    id: 'poppins',
    name: 'Poppins',
    family: '"Poppins", sans-serif',
    category: 'sans',
    googleFont: 'Poppins:wght@400;500;600;700',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    family: '"Montserrat", sans-serif',
    category: 'sans',
    googleFont: 'Montserrat:wght@400;500;600;700',
  },
  {
    id: 'raleway',
    name: 'Raleway',
    family: '"Raleway", sans-serif',
    category: 'sans',
    googleFont: 'Raleway:wght@400;500;600;700',
  },
  {
    id: 'open-sans',
    name: 'Open Sans',
    family: '"Open Sans", sans-serif',
    category: 'sans',
    googleFont: 'Open+Sans:wght@400;500;600;700',
  },

  {
    id: 'playfair',
    name: 'Playfair Display',
    family: '"Playfair Display", serif',
    category: 'serif',
    googleFont: 'Playfair+Display:wght@400;500;600;700',
  },
  {
    id: 'merriweather',
    name: 'Merriweather',
    family: '"Merriweather", serif',
    category: 'serif',
    googleFont: 'Merriweather:wght@400;700',
  },
  {
    id: 'lora',
    name: 'Lora',
    family: '"Lora", serif',
    category: 'serif',
    googleFont: 'Lora:wght@400;500;600;700',
  },
  {
    id: 'crimson',
    name: 'Crimson Pro',
    family: '"Crimson Pro", serif',
    category: 'serif',
    googleFont: 'Crimson+Pro:wght@400;500;600;700',
  },

  {
    id: 'space-grotesk',
    name: 'Space Grotesk',
    family: '"Space Grotesk", sans-serif',
    category: 'display',
    googleFont: 'Space+Grotesk:wght@400;500;600;700',
  },
  {
    id: 'sora',
    name: 'Sora',
    family: '"Sora", sans-serif',
    category: 'display',
    googleFont: 'Sora:wght@400;500;600;700',
  },
  {
    id: 'outfit',
    name: 'Outfit',
    family: '"Outfit", sans-serif',
    category: 'display',
    googleFont: 'Outfit:wght@400;500;600;700',
  },
  {
    id: 'clash-display',
    name: 'DM Sans',
    family: '"DM Sans", sans-serif',
    category: 'display',
    googleFont: 'DM+Sans:wght@400;500;600;700',
  },

  {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    family: '"JetBrains Mono", monospace',
    category: 'mono',
    googleFont: 'JetBrains+Mono:wght@400;500;600;700',
  },
  {
    id: 'fira-code',
    name: 'Fira Code',
    family: '"Fira Code", monospace',
    category: 'mono',
    googleFont: 'Fira+Code:wght@400;500;600;700',
  },
];

export const fontCategories = [
  { id: 'sans', name: 'Sans-Serif', description: 'Moderne et lisible' },
  { id: 'serif', name: 'Serif', description: 'Classique et élégant' },
  { id: 'display', name: 'Display', description: 'Créatif et unique' },
  { id: 'mono', name: 'Monospace', description: 'Style développeur' },
];

export const getFontById = (id: string): Font => {
  return fonts.find(f => f.id === id) || fonts[0];
};

export const getGoogleFontsUrl = (fontIds: string[]): string => {
  const fontParams = fontIds
    .map(id => getFontById(id).googleFont)
    .join('&family=');
  return `https://fonts.googleapis.com/css2?family=${fontParams}&display=swap`;
};