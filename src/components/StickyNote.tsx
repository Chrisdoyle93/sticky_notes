import { memo, useCallback, useRef, useState, type ChangeEvent } from 'react';
import type { Note } from '../types';
import { MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH, NOTE_COLORS } from '../types';
import { usePointerDrag } from '../hooks/usePointerDrag';

interface StickyNoteProps {
  note: Note;
  updateNote: (id: string, changes: Partial<Note>) => void;
  removeNote: (id: string) => void;
  bringToFront: (id: string) => void;
  onDragStateChange: (isDragging: boolean, isOverTrash: boolean) => void;
  trashZoneRef: React.RefObject<HTMLDivElement | null>;
}

const StickyNote = memo(function StickyNote({
  note,
  updateNote,
  removeNote,
  bringToFront,
  onDragStateChange,
  trashZoneRef,
}: StickyNoteProps) {
  const noteRef = useRef<HTMLDivElement>(null);
  const [isOverTrash, setIsOverTrash] = useState(false);

  const origPosRef = useRef({ x: 0, y: 0 });
  const origSizeRef = useRef({ w: 0, h: 0 });
  const wasOverTrashRef = useRef(false);

  const checkTrashZone = useCallback(
    (clientX: number, clientY: number): boolean => {
      const el = trashZoneRef.current;
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      );
    },
    [trashZoneRef],
  );

  const moveDrag = usePointerDrag({
    onDragStart: () => {
      origPosRef.current = { x: note.x, y: note.y };
      wasOverTrashRef.current = false;
      bringToFront(note.id);
      onDragStateChange(true, false);

      if (noteRef.current) {
        noteRef.current.style.willChange = 'transform';
      }
    },
    onDragMove: (pos, delta) => {
      if (noteRef.current) {
        noteRef.current.style.transform = `translate(${delta.dx}px, ${delta.dy}px)`;
      }

      const over = checkTrashZone(pos.x, pos.y);
      if (over !== wasOverTrashRef.current) {
        wasOverTrashRef.current = over;
        setIsOverTrash(over);
        onDragStateChange(true, over);
      }
    },
    onDragEnd: (pos, delta) => {
      if (noteRef.current) {
        noteRef.current.style.transform = '';
        noteRef.current.style.willChange = '';
      }
      setIsOverTrash(false);
      wasOverTrashRef.current = false;

      if (checkTrashZone(pos.x, pos.y)) {
        removeNote(note.id);
      } else {
        updateNote(note.id, {
          x: origPosRef.current.x + delta.dx,
          y: origPosRef.current.y + delta.dy,
        });
      }
      onDragStateChange(false, false);
    },
  });

  const resizeDrag = usePointerDrag({
    onDragStart: () => {
      origSizeRef.current = { w: note.width, h: note.height };
      bringToFront(note.id);
    },
    onDragMove: (_pos, delta) => {
      if (noteRef.current) {
        const w = Math.max(MIN_NOTE_WIDTH, origSizeRef.current.w + delta.dx);
        const h = Math.max(MIN_NOTE_HEIGHT, origSizeRef.current.h + delta.dy);
        noteRef.current.style.width = `${w}px`;
        noteRef.current.style.height = `${h}px`;
      }
    },
    onDragEnd: (_pos, delta) => {
      if (noteRef.current) {
        noteRef.current.style.width = '';
        noteRef.current.style.height = '';
      }
      updateNote(note.id, {
        width: Math.max(MIN_NOTE_WIDTH, origSizeRef.current.w + delta.dx),
        height: Math.max(MIN_NOTE_HEIGHT, origSizeRef.current.h + delta.dy),
      });
    },
  });

  const handleTextChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      updateNote(note.id, { text: e.target.value });
    },
    [note.id, updateNote],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      bringToFront(note.id);
    },
    [note.id, bringToFront],
  );

  const handleDelete = useCallback(() => {
    removeNote(note.id);
  }, [note.id, removeNote]);

  const handleToggleMinimize = useCallback(() => {
    updateNote(note.id, { minimized: !note.minimized });
  }, [note.id, note.minimized, updateNote]);

  const presetColors = NOTE_COLORS[note.color];
  const colors = note.customColor
    ? { bg: note.customColor.bg, header: note.customColor.header }
    : presetColors;
  const isInteracting = moveDrag.isDragging || resizeDrag.isDragging;
  const isMinimized = !!note.minimized;

  const className = [
    'sticky-note',
    isInteracting && 'sticky-note--dragging',
    isOverTrash && 'sticky-note--over-trash',
    isMinimized && 'sticky-note--minimized',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={noteRef}
      className={className}
      style={{
        left: note.x,
        top: note.y,
        width: note.width,
        height: isMinimized ? undefined : note.height,
        zIndex: note.zIndex,
        backgroundColor: colors.bg,
      }}
      onPointerDown={handlePointerDown}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <div
        className="sticky-note__header"
        style={{ backgroundColor: colors.header }}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          moveDrag.handlePointerDown(e);
        }}
      >
        <button
          className="sticky-note__minimize"
          onClick={handleToggleMinimize}
          onPointerDown={(e) => e.stopPropagation()}
          title={isMinimized ? 'Expand note' : 'Minimize note'}
          aria-label={isMinimized ? 'Expand note' : 'Minimize note'}
        >
          {isMinimized ? '▢' : '▁'}
        </button>
        <div className="sticky-note__header-spacer" />
        <button
          className="sticky-note__delete"
          onClick={handleDelete}
          onPointerDown={(e) => e.stopPropagation()}
          title="Delete note"
          aria-label="Delete note"
        >
          ✕
        </button>
      </div>

      {!isMinimized && (
        <div className="sticky-note__body">
          <textarea
            className="sticky-note__text"
            value={note.text}
            onChange={handleTextChange}
            placeholder="Type here…"
            spellCheck={false}
          />
        </div>
      )}

      {!isMinimized && (
        <div
          className="sticky-note__resize"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            resizeDrag.handlePointerDown(e);
          }}
        />
      )}
    </div>
  );
});

export default StickyNote;