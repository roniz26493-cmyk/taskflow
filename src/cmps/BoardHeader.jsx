import { MemberAvatar } from './MemberAvatar'

export function BoardHeader({ board, onToggleStar }) {
  var members = board.members || []

  return (
    <header className="board-header">
      <h1 className="board-title">{board.title}</h1>
      <button
        className={'btn-star' + (board.isStarred ? ' starred' : '')}
        onClick={onToggleStar}
        title={board.isStarred ? 'Unstar board' : 'Star board'}
      >
        {board.isStarred ? '★' : '☆'}
      </button>

      <ul className="board-members">
        {members.map(member => (
          <li key={member._id}>
            <MemberAvatar member={member} />
          </li>
        ))}
      </ul>
    </header>
  )
}
