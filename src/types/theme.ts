export type AcademicTheme = 'prashnasetu' | 'vedic' | 'classic';

export interface ThemeConfig {
  id: AcademicTheme;
  name: string;
  marathiName: string;
  badge: string;
  headerBg: string;
  headerBorder: string;
  logoBg: string;
  primaryButton: string;
  accentText: string;
  cardHighlight: string;
}

export const THEMES: Record<AcademicTheme, ThemeConfig> = {
  prashnasetu: {
    id: 'prashnasetu',
    name: 'PrashnaSetu Teal & Kesar',
    marathiName: 'Mayur & Kesar (Flagship Teal)',
    badge: 'Deep Teal & Saffron Gold',
    headerBg: 'bg-[#08282e] border-amber-600/30',
    headerBorder: 'border-amber-600/30',
    logoBg: 'from-amber-500 via-orange-500 to-amber-600',
    primaryButton: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-amber-600/25',
    accentText: 'text-amber-400',
    cardHighlight: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  },
  vedic: {
    id: 'vedic',
    name: 'Vedic Saffron & Royal Slate',
    marathiName: 'Kesar & Neel (Royal Slate)',
    badge: 'Royal Slate & Saffron',
    headerBg: 'bg-[#0f172a] border-amber-500/30',
    headerBorder: 'border-amber-500/30',
    logoBg: 'from-orange-500 via-amber-500 to-yellow-500',
    primaryButton: 'bg-orange-600 hover:bg-orange-500 text-white shadow-orange-600/25',
    accentText: 'text-orange-400',
    cardHighlight: 'bg-orange-500/10 text-orange-300 border-orange-500/30',
  },
  classic: {
    id: 'classic',
    name: 'Scholar Emerald & Ink',
    marathiName: 'Pachu & Shahi (Emerald)',
    badge: 'Emerald & Ink',
    headerBg: 'bg-[#064e3b] border-emerald-500/30',
    headerBorder: 'border-emerald-500/30',
    logoBg: 'from-emerald-500 via-teal-500 to-emerald-600',
    primaryButton: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25',
    accentText: 'text-emerald-300',
    cardHighlight: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  },
};
