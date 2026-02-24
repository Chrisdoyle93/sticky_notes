import { useCallback, useEffect, useRef, useState } from 'react';

export interface DragPosition {
  x: number;
  y: number;
}

export interface DragDelta {
  dx: number;
  dy: number;
}

export interface PointerDragCallbacks {
  onDragStart?: (startPos: DragPosition) => void;
  onDragMove?: (pos: DragPosition, delta: DragDelta) => void;
  onDragEnd?: (pos: DragPosition, delta: DragDelta) => void;
}

export function usePointerDrag(callbacks: PointerDragCallbacks) {
  const [isDragging, setIsDragging] = useState(false);
  const startPosRef = useRef<DragPosition>({ x: 0, y: 0 });
  const cbRef = useRef(callbacks);

  useEffect(() => {
    cbRef.current = callbacks;
  });

  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => cleanupRef.current?.();
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;

    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);

    startPosRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
    cbRef.current.onDragStart?.({ x: e.clientX, y: e.clientY });

    const buildDelta = (ev: PointerEvent): DragDelta => ({
      dx: ev.clientX - startPosRef.current.x,
      dy: ev.clientY - startPosRef.current.y,
    });

    const detach = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
      target.removeEventListener('lostpointercapture', onLostCapture);
      cleanupRef.current = null;
    };

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      cbRef.current.onDragMove?.(
        { x: ev.clientX, y: ev.clientY },
        buildDelta(ev),
      );
    };

    const onUp = (ev: PointerEvent) => {
      cbRef.current.onDragEnd?.(
        { x: ev.clientX, y: ev.clientY },
        buildDelta(ev),
      );
      setIsDragging(false);
      detach();
    };

    const onLostCapture = () => {
      setIsDragging(false);
      detach();
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('lostpointercapture', onLostCapture);
    cleanupRef.current = detach;
  }, []);

  return { isDragging, handlePointerDown } as const;
}