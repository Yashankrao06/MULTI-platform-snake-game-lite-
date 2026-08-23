export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Position {
  x: number;
  y: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
}

export type GameMode = 'CLASSIC' | 'NO_WALLS';

export type SnakeSkinId =
  | 'classic'
  | 'cyber'
  | 'lava'
  | 'coral'
  | 'amethyst'
  | 'gold'
  | 'arcade'
  | 'frost';

export interface SnakeSkin {
  id: SnakeSkinId;
  name: string;
  tagline: string;
  emoji: string;
  headColor: string;
  headGlow: string;
  bodyColor: string;
  bodySecondary: string;
  borderColor?: string;
  eyeColor: string;
  pupilColor: string;
  particleColor: string;
  previewBg: string;
}

export interface ProjectFile {
  id: string;
  name: string;
  path: string;
  language: 'python' | 'bash' | 'markdown' | 'text';
  category: 'source' | 'build' | 'config' | 'docs';
  description: string;
  content: string;
}
