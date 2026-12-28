import { useRef } from 'react'
import { MemberAvatar } from './MemberAvatar'
import { IconClose } from './Icons'
import { usePopoverClose } from '../customHooks/usePopoverClose'
import { getEmptyFilter, isFilterActive } from '../services/board/board.util'
import { getLabelColor } from '../services/util.service'

var DUE_OPTIONS = [
  { value: 'none', label: 'No dates' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'soon', label: 'Due in the next day' },
  { value: 'complete', label: 'Marked as complete' },
]

// Trello-like "Filter" popover: keyword, members, due date and labels
export function BoardFilter({ board, filterBy, onSetFilter, onClose }) {
  var popoverRef = useRef(null)
  usePopoverClose(popoverRef, onClose)

  // Adds the id if it is missing, removes it if it is there
  function onToggle(field, id) {
    var ids = filterBy[field]
    var newIds = ids.includes(id) ? ids.filter(currId => currId !== id) : [...ids, id]
    onSetFilter({ ...filterBy, [field]: newIds })
  }

  return (
    <div className="board-filter popover" ref={popoverRef} role="dialog" aria-label="Filter">
      <header className="popover-header">
        <h3>Filter</h3>
        <button className="btn btn-icon" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>

      <label className="popover-label" htmlFor="filter-txt">Keyword</label>
      <input
        id="filter-txt"
        className="input"
        autoFocus
        value={filterBy.txt}
        onChange={ev => onSetFilter({ ...filterBy, txt: ev.target.value })}
        placeholder="Enter a keyword..."
      />

      <p className="popover-label">Members</p>
      <ul className="filter-options">
        {(board.members || []).map(member => (
          <li key={member._id}>
            <label>
              <input type="checkbox" checked={filterBy.memberIds.includes(member._id)} onChange={() => onToggle('memberIds', member._id)} />
              <MemberAvatar member={member} />
              <span>{member.fullname}</span>
            </label>
          </li>
        ))}
      </ul>

      <p className="popover-label">Due date</p>
      <ul className="filter-options">
        {DUE_OPTIONS.map(option => (
          <li key={option.value}>
            <label>
              <input
                type="checkbox"
                checked={filterBy.due === option.value}
                onChange={() => onSetFilter({ ...filterBy, due: filterBy.due === option.value ? '' : option.value })}
              />
              <span>{option.label}</span>
            </label>
          </li>
        ))}
      </ul>

      <p className="popover-label">Labels</p>
      <ul className="filter-options">
        {(board.labels || []).map(label => (
          <li key={label.id}>
            <label>
              <input type="checkbox" checked={filterBy.labelIds.includes(label.id)} onChange={() => onToggle('labelIds', label.id)} />
              <span className="filter-label" style={{ backgroundColor: getLabelColor(label.color) }}>{label.title}</span>
            </label>
          </li>
        ))}
      </ul>

      {isFilterActive(filterBy) && (
        <button className="btn btn-block filter-clear" onClick={() => onSetFilter(getEmptyFilter())}>Clear filter</button>
      )}
    </div>
  )
}
