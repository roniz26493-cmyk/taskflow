// Small inline SVG icons. They use the current text color.

function Icon({ children, size = 16, fill = 'none' }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function IconPlus() {
  return <Icon><path d="M12 5v14M5 12h14" /></Icon>
}

export function IconClose() {
  return <Icon><path d="M18 6 6 18M6 6l12 12" /></Icon>
}

export function IconEdit() {
  return <Icon size={14}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></Icon>
}

export function IconTrash() {
  return <Icon size={14}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></Icon>
}

export function IconClock() {
  return <Icon size={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
}

export function IconDescription() {
  return <Icon size={14}><path d="M4 6h16M4 12h16M4 18h10" /></Icon>
}

export function IconBoard({ size = 18 }) {
  return <Icon size={size}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 7v8M16 7v4" /></Icon>
}

export function IconTag() {
  return <Icon size={14}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" /><circle cx="7.5" cy="7.5" r="1.5" /></Icon>
}

export function IconUser() {
  return <Icon size={14}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Icon>
}

export function IconStar({ isFilled = false, size = 16 }) {
  return (
    <Icon size={size} fill={isFilled ? 'currentColor' : 'none'}>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z" />
    </Icon>
  )
}

export function IconMore() {
  return <Icon><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Icon>
}

export function IconCheck({ size = 16 }) {
  return <Icon size={size}><path d="m5 12 5 5 9-10" /></Icon>
}

export function IconChecklist({ size = 14 }) {
  return <Icon size={size}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="m8 12 3 3 5-6" /></Icon>
}

export function IconPaperclip({ size = 14 }) {
  return <Icon size={size}><path d="m21 11-8.6 8.6a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L10 17.4a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" /></Icon>
}

export function IconCover({ size = 14 }) {
  return <Icon size={size}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 10h18" /></Icon>
}

export function IconLink({ size = 14 }) {
  return <Icon size={size}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></Icon>
}

export function IconFilter() {
  return <Icon><path d="M4 6h16M7 12h10M10 18h4" /></Icon>
}
