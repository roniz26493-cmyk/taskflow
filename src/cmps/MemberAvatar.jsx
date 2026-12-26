import { getInitials } from '../services/util.service'

export function MemberAvatar({ member }) {
  if (member.imgUrl) {
    return <img className="member-avatar" src={member.imgUrl} alt={member.fullname} title={member.fullname} />
  }
  return (
    <span className="member-avatar" title={member.fullname}>
      {getInitials(member.fullname)}
    </span>
  )
}
