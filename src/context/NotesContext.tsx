import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import type { Note, NoteColor, CustomColor } from '../types';
import { DEFAULT_NOTE_HEIGHT, DEFAULT_NOTE_WIDTH } from '../types';
import * as api from '../api/notesApi';

interface NotesState {
  notes: Record<string, Note>;
  nextZIndex: number;
  isLoading: boolean;
}

const INITIAL_STATE: NotesState = {
  notes: {},
  nextZIndex: 1,
  isLoading: true,
};

type NotesAction =
  | { type: 'LOAD_NOTES'; payload: Note[] }
  | { type: 'ADD_NOTE'; payload: Omit<Note, 'zIndex'> }
  | { type: 'UPDATE_NOTE'; payload: { id: string; changes: Partial<Note> } }
  | { type: 'REMOVE_NOTE'; payload: string }
  | { type: 'BRING_TO_FRONT'; payload: string };

function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case 'LOAD_NOTES': {
      const notes: Record<string, Note> = {};
      let maxZ = 0;
      for (const note of action.payload) {
        notes[note.id] = note;
        maxZ = Math.max(maxZ, note.zIndex);
      }
      return { notes, nextZIndex: maxZ + 1, isLoading: false };
    }

    case 'ADD_NOTE': {
      const note: Note = { ...action.payload, zIndex: state.nextZIndex };
      return {
        ...state,
        notes: { ...state.notes, [note.id]: note },
        nextZIndex: state.nextZIndex + 1,
      };
    }

    case 'UPDATE_NOTE': {
      const existing = state.notes[action.payload.id];
      if (!existing) return state;
      return {
        ...state,
        notes: {
          ...state.notes,
          [action.payload.id]: { ...existing, ...action.payload.changes },
        },
      };
    }

    case 'REMOVE_NOTE': {
      if (!state.notes[action.payload]) return state;
      const { [action.payload]: _, ...rest } = state.notes;
      void _;
      return { ...state, notes: rest };
    }

    case 'BRING_TO_FRONT': {
      const note = state.notes[action.payload];
      if (!note || note.zIndex === state.nextZIndex - 1) return state;
      return {
        ...state,
        notes: {
          ...state.notes,
          [action.payload]: { ...note, zIndex: state.nextZIndex },
        },
        nextZIndex: state.nextZIndex + 1,
      };
    }

    default:
      return state;
  }
}

interface NotesContextValue {
  notes: Note[];
  isLoading: boolean;
  addNote: (
    x: number,
    y: number,
    color: NoteColor,
    width?: number,
    height?: number,
    customColor?: CustomColor,
  ) => void;
  updateNote: (id: string, changes: Partial<Note>) => void;
  removeNote: (id: string) => void;
  bringToFront: (id: string) => void;
}

const NotesContext = createContext<NotesContextValue | null>(null);

const PERSIST_DEBOUNCE_MS = 300;

export function NotesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(notesReducer, INITIAL_STATE);

  useEffect(() => {
    api
      .fetchNotes()
      .then((notes) => dispatch({ type: 'LOAD_NOTES', payload: notes }))
      .catch((err) => {
        console.error('Failed to load notes:', err);
        dispatch({ type: 'LOAD_NOTES', payload: [] });
      });
  }, []);

  const saveTimer = useRef(0);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (state.isLoading) return;
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      api
        .saveAllNotes(Object.values(state.notes))
        .catch((err) => console.error('Failed to save notes:', err));
    }, PERSIST_DEBOUNCE_MS);
    return () => window.clearTimeout(saveTimer.current);
  }, [state.notes, state.isLoading]);

  const addNote = useCallback(
    (
      x: number,
      y: number,
      color: NoteColor,
      width = DEFAULT_NOTE_WIDTH,
      height = DEFAULT_NOTE_HEIGHT,
      customColor?: CustomColor,
    ) => {
      dispatch({
        type: 'ADD_NOTE',
        payload: {
          id: crypto.randomUUID(),
          x,
          y,
          width,
          height,
          text: '',
          color,
          ...(customColor ? { customColor } : {}),
        },
      });
    },
    [],
  );

  const updateNote = useCallback(
    (id: string, changes: Partial<Note>) =>
      dispatch({ type: 'UPDATE_NOTE', payload: { id, changes } }),
    [],
  );

  const removeNote = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_NOTE', payload: id });
    api.deleteNote(id).catch((err) => console.error('Failed to delete note:', err));
  }, []);

  const bringToFront = useCallback(
    (id: string) => dispatch({ type: 'BRING_TO_FRONT', payload: id }),
    [],
  );

  const notes = useMemo(() => Object.values(state.notes), [state.notes]);

  const value = useMemo<NotesContextValue>(
    () => ({ notes, isLoading: state.isLoading, addNote, updateNote, removeNote, bringToFront }),
    [notes, state.isLoading, addNote, updateNote, removeNote, bringToFront],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used within a NotesProvider');
  return ctx;
}