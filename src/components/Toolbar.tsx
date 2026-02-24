import { memo, useCallback, useRef, useState } from 'react';
import { NOTE_COLORS, type NoteColor, type CustomColor } from '../types';

const COLOR_KEYS = Object.keys(NOTE_COLORS) as NoteColor[];

interface ToolbarProps {
  selectedColor: NoteColor;
  customColor: CustomColor | null;
  onColorChange: (color: NoteColor) => void;
  onCustomColorChange: (custom: CustomColor | null) => void;
  onAddNote: () => void;
}

function lightenHex(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lr = Math.min(255, Math.round(r + (255 - r) * amount));
  const lg = Math.min(255, Math.round(g + (255 - g) * amount));
  const lb = Math.min(255, Math.round(b + (255 - b) * amount));
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`;
}

const Toolbar = memo(function Toolbar({
  selectedColor,
  customColor,
  onColorChange,
  onCustomColorChange,
  onAddNote,
}: ToolbarProps) {
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [pickerColor, setPickerColor] = useState('#FF6B6B');
  const pickerRef = useRef<HTMLDivElement>(null);
  const isCustomSelected = customColor !== null;

  const handlePresetClick = useCallback(
    (color: NoteColor) => {
      onCustomColorChange(null);
      onColorChange(color);
    },
    [onColorChange, onCustomColorChange],
  );

  const handleCustomToggle = useCallback(() => {
    setShowCustomPicker((prev) => !prev);
  }, []);

  const handlePickerChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const hex = e.target.value;
      setPickerColor(hex);
      const custom: CustomColor = {
        header: hex,
        bg: lightenHex(hex, 0.55),
      };
      onCustomColorChange(custom);
    },
    [onCustomColorChange],
  );

  const handleApplyCustom = useCallback(() => {
    const custom: CustomColor = {
      header: pickerColor,
      bg: lightenHex(pickerColor, 0.55),
    };
    onCustomColorChange(custom);
    setShowCustomPicker(false);
  }, [pickerColor, onCustomColorChange]);

  return (
    <div
      className="toolbar"
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <div className="toolbar__colors">
        {COLOR_KEYS.map((color) => (
          <button
            key={color}
            className={`toolbar__color${
              color === selectedColor && !isCustomSelected
                ? ' toolbar__color--selected'
                : ''
            }`}
            style={{ backgroundColor: NOTE_COLORS[color].header }}
            onClick={() => handlePresetClick(color)}
            title={NOTE_COLORS[color].label}
            aria-label={`Select ${NOTE_COLORS[color].label} color`}
          />
        ))}
      </div>

      <div className="toolbar__divider" />

      <div className="toolbar__custom-section" ref={pickerRef}>
        <button
          className={`toolbar__custom-btn${isCustomSelected ? ' toolbar__custom-btn--active' : ''}`}
          onClick={handleCustomToggle}
          title="Custom color"
          aria-label="Custom color"
          style={
            isCustomSelected && customColor
              ? { borderColor: customColor.header, background: customColor.bg }
              : undefined
          }
        >
          <span className="toolbar__custom-icon">🎨</span>
        </button>

        {showCustomPicker && (
          <div className="toolbar__picker-dropdown">
            <label className="toolbar__picker-label">Pick a color</label>
            <div className="toolbar__picker-row">
              <input
                type="color"
                className="toolbar__color-input"
                value={pickerColor}
                onChange={handlePickerChange}
              />
              <div
                className="toolbar__picker-preview"
                style={{
                  background: lightenHex(pickerColor, 0.55),
                  borderColor: pickerColor,
                }}
              >
                <div
                  className="toolbar__picker-preview-header"
                  style={{ background: pickerColor }}
                />
              </div>
            </div>
            <button className="toolbar__picker-apply" onClick={handleApplyCustom}>
              Apply
            </button>
          </div>
        )}
      </div>

      <div className="toolbar__divider" />

      <button className="toolbar__add" onClick={onAddNote} title="Add note">
        +<span className="toolbar__add-label"> New Note</span>
      </button>
      <span className="toolbar__hint">or drag on canvas to draw</span>
    </div>
  );
});

export default Toolbar;