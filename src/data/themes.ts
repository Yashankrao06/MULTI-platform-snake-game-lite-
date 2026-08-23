export type WebsiteThemeId = 'graphite' | 'light' | 'cyberpunk' | 'terminal' | 'nord';
export type LayoutMode = 'standard' | 'focus' | 'split';

export interface WebsiteTheme {
  id: WebsiteThemeId;
  name: string;
  emoji: string;
  description: string;
  bgPage: string;
  bgCard: string;
  bgCardSecondary: string;
  bgHeader: string;
  borderPrimary: string;
  borderSecondary: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentColor: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  canvasBg: string;
  canvasGrid: string;
}

export const WEBSITE_THEMES: Record<WebsiteThemeId, WebsiteTheme> = {
  graphite: {
    id: 'graphite',
    name: 'macOS Graphite',
    emoji: '🍎',
    description: 'Clean dark macOS studio palette',
    bgPage: 'bg-[#1E222A]',
    bgCard: 'bg-[#282C34]',
    bgCardSecondary: 'bg-[#21252B]',
    bgHeader: 'bg-[#282C34]/95',
    borderPrimary: 'border-slate-700/60',
    borderSecondary: 'border-slate-800/80',
    textPrimary: 'text-white',
    textSecondary: 'text-slate-300',
    textMuted: 'text-slate-400',
    accentColor: 'emerald',
    accentBg: 'bg-emerald-600',
    accentHover: 'hover:bg-emerald-500 active:bg-emerald-700',
    accentText: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15',
    badgeBorder: 'border-emerald-500/30',
    badgeText: 'text-emerald-300',
    canvasBg: '#181A1F',
    canvasGrid: '#242832',
  },
  light: {
    id: 'light',
    name: 'Apple Clean Light',
    emoji: '☀️',
    description: 'Crisp light developer aesthetic',
    bgPage: 'bg-[#F4F5F7]',
    bgCard: 'bg-white',
    bgCardSecondary: 'bg-[#EAECEF]',
    bgHeader: 'bg-white/95',
    borderPrimary: 'border-slate-300/80',
    borderSecondary: 'border-slate-200',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-700',
    textMuted: 'text-slate-500',
    accentColor: 'emerald',
    accentBg: 'bg-emerald-600',
    accentHover: 'hover:bg-emerald-500 active:bg-emerald-700',
    accentText: 'text-emerald-600',
    badgeBg: 'bg-emerald-50',
    badgeBorder: 'border-emerald-200',
    badgeText: 'text-emerald-800',
    canvasBg: '#F8FAFC',
    canvasGrid: '#E2E8F0',
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    emoji: '⚡',
    description: 'High-contrast midnight indigo & neon cyan',
    bgPage: 'bg-[#0A0C16]',
    bgCard: 'bg-[#12162B]',
    bgCardSecondary: 'bg-[#0E1222]',
    bgHeader: 'bg-[#12162B]/95',
    borderPrimary: 'border-cyan-500/30',
    borderSecondary: 'border-cyan-900/40',
    textPrimary: 'text-cyan-50',
    textSecondary: 'text-cyan-200/80',
    textMuted: 'text-cyan-400/60',
    accentColor: 'cyan',
    accentBg: 'bg-cyan-500',
    accentHover: 'hover:bg-cyan-400 active:bg-cyan-600',
    accentText: 'text-cyan-400',
    badgeBg: 'bg-cyan-500/15',
    badgeBorder: 'border-cyan-500/40',
    badgeText: 'text-cyan-300',
    canvasBg: '#080A12',
    canvasGrid: '#151C33',
  },
  terminal: {
    id: 'terminal',
    name: 'Retro Phosphor CRT',
    emoji: '📟',
    description: 'Classic 80s arcade green terminal',
    bgPage: 'bg-[#080D0A]',
    bgCard: 'bg-[#0F1A13]',
    bgCardSecondary: 'bg-[#0A120D]',
    bgHeader: 'bg-[#0F1A13]/95',
    borderPrimary: 'border-emerald-600/40',
    borderSecondary: 'border-emerald-900/40',
    textPrimary: 'text-emerald-100',
    textSecondary: 'text-emerald-300/80',
    textMuted: 'text-emerald-500/60',
    accentColor: 'emerald',
    accentBg: 'bg-emerald-500',
    accentHover: 'hover:bg-emerald-400 active:bg-emerald-600',
    accentText: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/20',
    badgeBorder: 'border-emerald-500/40',
    badgeText: 'text-emerald-300',
    canvasBg: '#050A07',
    canvasGrid: '#112217',
  },
  nord: {
    id: 'nord',
    name: 'Nordic Frost',
    emoji: '❄️',
    description: 'Calm arctic slate and ice blue',
    bgPage: 'bg-[#161B22]',
    bgCard: 'bg-[#21262D]',
    bgCardSecondary: 'bg-[#1B2028]',
    bgHeader: 'bg-[#21262D]/95',
    borderPrimary: 'border-sky-700/40',
    borderSecondary: 'border-slate-700/60',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-300',
    textMuted: 'text-slate-400',
    accentColor: 'sky',
    accentBg: 'bg-sky-600',
    accentHover: 'hover:bg-sky-500 active:bg-sky-700',
    accentText: 'text-sky-400',
    badgeBg: 'bg-sky-500/15',
    badgeBorder: 'border-sky-500/30',
    badgeText: 'text-sky-300',
    canvasBg: '#12151B',
    canvasGrid: '#1F2733',
  },
};
