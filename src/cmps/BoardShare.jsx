import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { MemberAvatar } from './MemberAvatar'
import { IconClose } from './Icons'
import { usePopoverClose } from '../customHooks/usePopoverClose'
import { userService } from '../services/user'

// "Share" popover: add existing users to the board or remove members.
// The board creator always stays a member, and you cannot remove yourself.
export function BoardShare({ board, onUpdateMembers, onClose }) {
  var loggedinUser = useSelector(storeState => storeState.userModule.user)
  var [users, setUsers] = useState(null)
  var [txt, setTxt] = useState('')
  var popoverRef = useRef(null)
  usePopoverClose(popoverRef, onClose)

  useEffect(() => {
    userService.getUsers()
      .then(setUsers)
      .catch(() => setUsers([]))
  }, [])

  var members = board.members || []
  var memberIds = members.map(member => member._id)
  var creatorId = board.createdBy && board.createdBy._id
  var cleanTxt = txt.trim().toLowerCase()
  var usersToAdd = (users || []).filter(user =>
    !memberIds.includes(user._id) &&
    cleanTxt &&
    (user.fullname.toLowerCase().includes(cleanTxt) || (user.username || '').toLowerCase().includes(cleanTxt))
  )

  function onAddMember(user) {
    onUpdateMembers([...members, { _id: user._id, fullname: user.fullname, imgUrl: user.imgUrl || '' }])
    setTxt('')
  }

  function onRemoveMember(memberId) {
    onUpdateMembers(members.filter(member => member._id !== memberId))
  }

  return (
    <div className="board-share popover" ref={popoverRef} role="dialog" aria-label="Share board">
      <header className="popover-header">
        <h3>Share board</h3>
        <button className="btn btn-icon" onClick={onClose} title="Close" aria-label="Close">
          <IconClose />
        </button>
      </header>

      <input
        className="input"
        autoFocus
        value={txt}
        onChange={ev => setTxt(ev.target.value)}
        placeholder="Search people by name or username"
        aria-label="Search people"
      />

      {cleanTxt && (
        <ul className="share-results">
          {users === null && <li className="share-empty">Loading...</li>}
          {users !== null && !usersToAdd.length && <li className="share-empty">No people found</li>}
          {usersToAdd.map(user => (
            <li key={user._id}>
              <button className="share-user" onClick={() => onAddMember(user)}>
                <MemberAvatar member={user} />
                <span>{user.fullname}</span>
                <span className="share-add">Add</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="popover-label">Board members</p>
      <ul className="share-members">
        {members.map(member => (
          <li key={member._id}>
            <MemberAvatar member={member} />
            <span className="share-name">{member.fullname}</span>
            {member._id === creatorId && <span className="share-role">Admin</span>}
            {member._id !== creatorId && loggedinUser && member._id === loggedinUser._id && <span className="share-role">You</span>}
            {member._id !== creatorId && (!loggedinUser || member._id !== loggedinUser._id) && (
              <button className="btn btn-subtle" onClick={() => onRemoveMember(member._id)}>Remove</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
