// Small inline SVG icons. They use the current text color.

function Icon({ children, size = 16 }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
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
  return <Icon size={12}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
}

export function IconDescription() {
  return <Icon size={14}><path d="M4 6h16M4 12h16M4 18h10" /></Icon>
}

export function IconBoard() {
  return <Icon size={18}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 7v8M16 7v4" /></Icon>
}

export function IconTag() {
  return <Icon size={14}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" /><circle cx="7.5" cy="7.5" r="1.5" /></Icon>
}

export function IconUser() {
  return <Icon size={14}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Icon>
}
