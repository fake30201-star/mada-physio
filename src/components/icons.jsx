// أيقونات SVG بخط رفيع — مستخدمة في الموقع ولوحة التحكم
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
}

const P = ({ children, ...rest }) => (
  <svg {...base} width="24" height="24" aria-hidden="true" {...rest}>
    {children}
  </svg>
)

export const IconSpine = (p) => (
  <P {...p}>
    <path d="M12 3v18" />
    <path d="M8 5h8M8 9h8M8 13h8M8 17h8" />
  </P>
)
export const IconRecovery = (p) => (
  <P {...p}>
    <path d="M5 19V9a3 3 0 0 1 6 0v6a3 3 0 0 0 6 0V5" />
    <circle cx="5" cy="19" r="1.6" />
    <circle cx="17" cy="5" r="1.6" />
  </P>
)
export const IconSport = (p) => (
  <P {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5c2.5 2.4 2.5 14.6 0 17M3.5 12h17M5.5 6.5c3.6 1.6 9.4 1.6 13 0M5.5 17.5c3.6-1.6 9.4-1.6 13 0" />
  </P>
)
export const IconChild = (p) => (
  <P {...p}>
    <circle cx="12" cy="7" r="3.2" />
    <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    <path d="M9.6 5.4h.01M14.4 5.4h.01" />
  </P>
)
export const IconNeuro = (p) => (
  <P {...p}>
    <circle cx="12" cy="12" r="2.2" />
    <path d="M12 9.8V5M12 14.2V19M9.8 12H5M14.2 12H19M9.9 9.9 6.8 6.8M14.1 9.9l3.1-3.1M9.9 14.1l-3.1 3.1M14.1 14.1l3.1 3.1" />
  </P>
)
export const IconHands = (p) => (
  <P {...p}>
    <path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V11" />
    <path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11" />
    <path d="M14 11V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a5 5 0 0 1-5-5v-3.5a1.5 1.5 0 0 1 3 0" />
  </P>
)
export const IconDesk = (p) => (
  <P {...p}>
    <rect x="3" y="5" width="18" height="9" rx="1.6" />
    <path d="M8 18h8M12 14v4" />
  </P>
)
export const IconWomen = (p) => (
  <P {...p}>
    <circle cx="12" cy="9" r="5" />
    <path d="M12 14v7M9 18h6" />
  </P>
)
export const IconClock = (p) => (
  <P {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 1.8" />
  </P>
)
export const IconPhone = (p) => (
  <P {...p}>
    <path d="M6.5 3.5h2.2l1.4 3.6-1.8 1.3a11 11 0 0 0 5.3 5.3l1.3-1.8 3.6 1.4v2.2a2.5 2.5 0 0 1-2.7 2.5C9.9 17.4 6.6 14.1 4 7.2A2.5 2.5 0 0 1 6.5 3.5Z" />
  </P>
)
export const IconWhatsapp = (p) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.04 2.5A9.4 9.4 0 0 0 3.9 16.6L2.6 21.4l4.9-1.3a9.4 9.4 0 1 0 4.54-17.6Zm0 1.7a7.7 7.7 0 0 1 0 15.4 7.6 7.6 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3a7.7 7.7 0 0 1 6.5-11.8Zm-3.2 3.7c-.2 0-.5.1-.7.3-.3.3-.8.9-.8 1.9s.8 2.1.9 2.3c.1.1 1.6 2.6 4 3.6 2 .8 2.4.7 2.8.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.4-.2-1.6-.8c-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-1.9-1.2 7 7 0 0 1-1.3-1.6c-.1-.2 0-.3.1-.4l.4-.5.3-.5v-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5Z" />
  </svg>
)
export const IconPin = (p) => (
  <P {...p}>
    <path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z" />
    <circle cx="12" cy="10.3" r="2.4" />
  </P>
)
export const IconCalendar = (p) => (
  <P {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2.2" />
    <path d="M3.5 10h17M8 3.5v3M16 3.5v3" />
  </P>
)
export const IconCheck = (p) => (
  <P {...p}>
    <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
  </P>
)
export const IconArrow = (p) => (
  <P {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </P>
)
export const IconUsers = (p) => (
  <P {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20c0-3.2 2.7-5.8 6-5.8s6 2.6 6 5.8" />
    <path d="M16 5.4a3.2 3.2 0 0 1 0 6.2M17.5 14.6c2 .7 3.5 2.6 3.5 5.4" />
  </P>
)
export const IconSpark = (p) => (
  <P {...p}>
    <path d="M12 3.5 13.6 9l5.4 1.6-5.4 1.6L12 17.6l-1.6-5.4L5 10.6 10.4 9 12 3.5Z" />
  </P>
)
export const IconChart = (p) => (
  <P {...p}>
    <path d="M4 20h16M7 16V9M12 16V5M17 16v-4" />
  </P>
)
export const IconGrid = (p) => (
  <P {...p}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
  </P>
)
export const IconList = (p) => (
  <P {...p}>
    <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
  </P>
)
export const IconSettings = (p) => (
  <P {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4Z" />
  </P>
)
export const IconClose = (p) => (
  <P {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </P>
)
export const IconMenu = (p) => (
  <P {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </P>
)
export const IconEdit = (p) => (
  <P {...p}>
    <path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z" />
  </P>
)
export const IconTrash = (p) => (
  <P {...p}>
    <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.2A1.8 1.8 0 0 0 9 21h6a1.8 1.8 0 0 0 1.8-1.8L17.5 7" />
  </P>
)
export const IconSearch = (p) => (
  <P {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </P>
)
export const IconLogout = (p) => (
  <P {...p}>
    <path d="M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14" />
    <path d="M17 8.5 20.5 12 17 15.5M10 12h10.5" />
  </P>
)
export const IconShield = (p) => (
  <P {...p}>
    <path d="M12 3.5 19 6v6c0 4.2-3 7.4-7 8.5-4-1.1-7-4.3-7-8.5V6l7-2.5Z" />
    <path d="m9 12 2 2 4-4" />
  </P>
)
export const IconStar = (p) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...p}>
    <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9L3.5 9.8l5.9-.8L12 3.6Z" />
  </svg>
)

export const SERVICE_ICONS = {
  spine: IconSpine,
  recovery: IconRecovery,
  sport: IconSport,
  child: IconChild,
  neuro: IconNeuro,
  hands: IconHands,
  desk: IconDesk,
  women: IconWomen,
}
