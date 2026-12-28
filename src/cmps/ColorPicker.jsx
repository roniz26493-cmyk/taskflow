import { IconCheck } from './Icons'

// Row of color swatches. The selected color shows a check mark.
export function ColorPicker({ colors, selectedColor, onSelect, label = 'Background' }) {
  return (
    <ul className="color-picker">
      {colors.map(color => (
        <li key={color}>
          <button
            type="button"
            className={'color-swatch' + (color === selectedColor ? ' selected' : '')}
            style={{ backgroundColor: color }}
            onClick={() => onSelect(color)}
            aria-label={`${label} ${color}`}
            aria-pressed={color === selectedColor}
          >
            {color === selectedColor && <IconCheck />}
          </button>
        </li>
      ))}
    </ul>
  )
}
