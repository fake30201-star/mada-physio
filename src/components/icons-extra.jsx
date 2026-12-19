const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
}

const P = ({ children, ...rest }) => (
  <svg {...base} width="24" height="24" aria-hidden="true" {...rest}>
    {children}
  </svg>
)

export const IconPlus = (p) => (
  <P {...p}>
    <path d="M12 5v14M5 12h14" />
  </P>
)
export const IconRefresh = (p) => (
  <P {...p}>
    <path d="M20 11a8 8 0 1 0-2.3 6.3" />
    <path d="M20 5v6h-6" />
  </P>
)
export const IconPrint = (p) => (
  <P {...p}>
    <path d="M7 9V4h10v5" />
    <rect x="4" y="9" width="16" height="7" rx="1.6" />
    <path d="M7 16h10v4H7z" />
  </P>
)
export const IconNote = (p) => (
  <P {...p}>
    <path d="M6 3.5h9L19 7v13.5H6z" />
    <path d="M9 12h7M9 16h5" />
  </P>
)

export const IconStethoscope = (p) => (
  <P {...p}>
    <path d="M6 3v5a4 4 0 0 0 8 0V3" />
    <path d="M10 12v3a5 5 0 0 0 10 0v-2" />
    <circle cx="20" cy="10" r="2" />
  </P>
)
export const IconPalm = (p) => (
  <P {...p}>
    <path d="M12 21c-4 0-6-2.5-6-6 0-2 .6-3.6 1.4-5" />
    <path d="M12 21c4 0 6-2.5 6-6 0-2-.6-3.6-1.4-5" />
    <path d="M12 21V9" />
    <path d="M12 9C12 6 10.5 3 8 3c0 3 1.5 6 4 6z" />
    <path d="M12 9c0-3 1.5-6 4-6 0 3-1.5 6-4 6z" />
  </P>
)
