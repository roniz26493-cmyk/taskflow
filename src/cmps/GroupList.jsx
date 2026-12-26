import { GroupPreview } from './GroupPreview'

export function GroupList({ groups, labels, members }) {
  return (
    <ul className="group-list">
      {groups.map(group => (
        <li key={group.id}>
          <GroupPreview group={group} labels={labels} members={members} />
        </li>
      ))}
    </ul>
  )
}
