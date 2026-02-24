export const NOTE_COLORS = {
  yellow: { bg: '#FFF9C4', header: '#FFF176', label: 'Yellow' },
  green: { bg: '#C8E6C9', header: '#A5D6A7', label: 'Green' },
  blue: { bg: '#BBDEFB', header: '#90CAF9', label: 'Blue' },
  pink: { bg: '#F8BBD0', header: '#F48FB1', label: 'Pink' },
  orange: { bg: '#FFE0B2', header: '#FFCC80', label: 'Orange' },
  purple: { bg: '#E1BEE7', header: '#CE93D8', label: 'Purple' },
} as const;

export type NoteColor = keyof typeof NOTE_COLORS;

export interface CustomColor {
  bg: string;
  header: string;
}

export interface Note {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: NoteColor;
  customColor?: CustomColor;
  zIndex: number;
  minimized?: boolean;
}

export const MIN_NOTE_WIDTH = 150;
export const MIN_NOTE_HEIGHT = 120;
export const DEFAULT_NOTE_WIDTH = 220;
export const DEFAULT_NOTE_HEIGHT = 200;
export const MIN_CREATION_SIZE = 60;