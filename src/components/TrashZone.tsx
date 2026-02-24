import { forwardRef } from 'react';

interface TrashZoneProps {
  isActive: boolean;
  isHighlighted: boolean;
}

const TrashZone = forwardRef<HTMLDivElement, TrashZoneProps>(
  function TrashZone({ isActive, isHighlighted }, ref) {
    const className = [
      'trash-zone',
      isActive && 'trash-zone--active',
      isHighlighted && 'trash-zone--highlighted',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={ref} className={className}>
        <span className="trash-zone__icon" role="img" aria-label="Trash">
          🗑
        </span>
        <span className="trash-zone__label">Drop here to delete</span>
      </div>
    );
  },
);

export default TrashZone;