import type { Note } from '../types';

const STORAGE_KEY = 'sticky-notes-data';
const SIMULATED_DELAY_MS = 80;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStorage(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Note[]) : [];
  } catch {
    return [];
  }
}

function writeStorage(notes: Note[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (err) {
    console.error('localStorage write failed:', err);
  }
}

export async function fetchNotes(): Promise<Note[]> {
  await delay(SIMULATED_DELAY_MS);
  return readStorage();
}

export async function createNote(note: Note): Promise<Note> {
  await delay(SIMULATED_DELAY_MS);
  const notes = readStorage();
  notes.push(note);
  writeStorage(notes);
  return note;
}

export async function updateNote(
  id: string,
  changes: Partial<Note>,
): Promise<Note> {
  await delay(SIMULATED_DELAY_MS);
  const notes = readStorage();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) throw new Error(`Note ${id} not found`);
  notes[index] = { ...notes[index], ...changes };
  writeStorage(notes);
  return notes[index];
}

export async function deleteNote(id: string): Promise<void> {
  await delay(SIMULATED_DELAY_MS);
  writeStorage(readStorage().filter((n) => n.id !== id));
}

export async function saveAllNotes(notes: Note[]): Promise<void> {
  await delay(SIMULATED_DELAY_MS);
  writeStorage(notes);
}