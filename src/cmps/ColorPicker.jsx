// Row of color swatches. The selected color shows a check mark.
export function ColorPicker({ colors, selectedColor, onSelect }) {
  return (
    <ul className="color-picker">
      {colors.map(color => (
        <li key={color}>
          <button
            type="button"
            className={'color-swatch' + (color === selectedColor ? ' selected' : '')}
            style={{ backgroundColor: color }}
            onClick={() => onSelect(color)}
            aria-label={`Background ${color}`}
            aria-pressed={color === selectedColor}
          >
            {color === selectedColor && '✓'}
          </button>
        </li>
      ))}
    </ul>
  )
}
