import { IconPaperclip, IconLink } from './Icons'

// The attachments (links and images) of a card
export function TaskAttachments({ attachments, coverImgUrl, onRemove, onToggleCover }) {
  return (
    <section className="task-details-section attachments">
      <header className="section-header">
        <h3><IconPaperclip size={20} /> Attachments</h3>
      </header>

      <ul className="attachment-list">
        {attachments.map(attachment => (
          <li key={attachment.id} className="attachment">
            <a className="attachment-thumb" href={attachment.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${attachment.name}`}>
              {attachment.isImage
                ? <img src={attachment.url} alt="" loading="lazy" />
                : <IconLink size={24} />}
            </a>
            <div className="attachment-info">
              <a className="attachment-name" href={attachment.url} target="_blank" rel="noopener noreferrer">
                {attachment.name}
              </a>
              {attachment.createdAt && (
                <span className="attachment-date">Added {new Date(attachment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              )}
              <div className="attachment-actions">
                {attachment.isImage && (
                  <button className="btn btn-link" onClick={() => onToggleCover(attachment.url)}>
                    {coverImgUrl === attachment.url ? 'Remove cover' : 'Make cover'}
                  </button>
                )}
                <button className="btn btn-link" onClick={() => onRemove(attachment.id)}>Delete</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
