import { useCallback, useRef, useState } from 'react';
import { useNotes } from '../context/NotesContext';
import {
  DEFAULT_NOTE_HEIGHT,
  DEFAULT_NOTE_WIDTH,
  MIN_CREATION_SIZE,
  NOTE_COLORS,
  type NoteColor,
  type CustomColor,
} from '../types';
import { usePointerDrag } from '../hooks/usePointerDrag';
import StickyNote from './StickyNote';
import TrashZone from './TrashZone';
import Toolbar from './Toolbar';

interface CreationRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function Board() {
  const { notes, isLoading, addNote, updateNote, removeNote, bringToFront } =
    useNotes();

  const [selectedColor, setSelectedColor] = useState<NoteColor>('yellow');
  const [customColor, setCustomColor] = useState<CustomColor | null>(null);
  const [isDraggingNote, setIsDraggingNote] = useState(false);
  const [isNoteOverTrash, setIsNoteOverTrash] = useState(false);
  const [creationRect, setCreationRect] = useState<CreationRect | null>(null);

  const trashZoneRef = useRef<HTMLDivElement | null>(null);

  const handleDragStateChange = useCallback(
    (isDragging: boolean, overTrash: boolean) => {
      setIsDraggingNote(isDragging);
      setIsNoteOverTrash(overTrash);
    },
    [],
  );

  const DRAG_THRESHOLD = 5;

  const createDrag = usePointerDrag({
    onDragMove: (pos, delta) => {
      if (
        Math.abs(delta.dx) < DRAG_THRESHOLD &&
        Math.abs(delta.dy) < DRAG_THRESHOLD
      )
        return;

      const x = Math.min(pos.x, pos.x - delta.dx);
      const y = Math.min(pos.y, pos.y - delta.dy);
      setCreationRect({
        x,
        y,
        width: Math.abs(delta.dx),
        height: Math.abs(delta.dy),
      });
    },
    onDragEnd: (pos, delta) => {
      setCreationRect(null);

      const meetsMinSize =
        Math.abs(delta.dx) >= MIN_CREATION_SIZE &&
        Math.abs(delta.dy) >= MIN_CREATION_SIZE;

      if (meetsMinSize) {
        const startX = pos.x - delta.dx;
        const startY = pos.y - delta.dy;
        addNote(
          Math.min(startX, pos.x),
          Math.min(startY, pos.y),
          selectedColor,
          Math.abs(delta.dx),
          Math.abs(delta.dy),
          customColor ?? undefined,
        );
      }
    },
  });

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      addNote(
        e.clientX - DEFAULT_NOTE_WIDTH / 2,
        e.clientY - DEFAULT_NOTE_HEIGHT / 2,
        selectedColor,
        undefined,
        undefined,
        customColor ?? undefined,
      );
    },
    [addNote, selectedColor, customColor],
  );

  const handleAddNote = useCallback(() => {
    const offsetX = Math.round((Math.random() - 0.5) * 120);
    const offsetY = Math.round((Math.random() - 0.5) * 120);
    addNote(
      window.innerWidth / 2 - DEFAULT_NOTE_WIDTH / 2 + offsetX,
      window.innerHeight / 2 - DEFAULT_NOTE_HEIGHT / 2 + offsetY,
      selectedColor,
      undefined,
      undefined,
      customColor ?? undefined,
    );
  }, [addNote, selectedColor, customColor]);

  if (isLoading) {
    return <div className="board board--loading">Loading notes…</div>;
  }

  const previewColors = customColor
    ? customColor
    : NOTE_COLORS[selectedColor];

  return (
    <div
      className="board"
      onPointerDown={createDrag.handlePointerDown}
      onDoubleClick={handleDoubleClick}
    >
      <Toolbar
        selectedColor={selectedColor}
        customColor={customColor}
        onColorChange={setSelectedColor}
        onCustomColorChange={setCustomColor}
        onAddNote={handleAddNote}
      />

      {notes.map((note) => (
        <StickyNote
          key={note.id}
          note={note}
          updateNote={updateNote}
          removeNote={removeNote}
          bringToFront={bringToFront}
          onDragStateChange={handleDragStateChange}
          trashZoneRef={trashZoneRef}
        />
      ))}

      {creationRect && (
        <div
          className="creation-preview"
          style={{
            left: creationRect.x,
            top: creationRect.y,
            width: creationRect.width,
            height: creationRect.height,
            borderColor: previewColors.header,
            backgroundColor: `${previewColors.bg}88`,
          }}
        />
      )}

      <TrashZone
        ref={trashZoneRef}
        isActive={isDraggingNote}
        isHighlighted={isNoteOverTrash}
      />
    </div>
  );
}