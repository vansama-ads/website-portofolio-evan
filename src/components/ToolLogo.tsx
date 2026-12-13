interface ToolLogoProps {
  icon: string
  name?: string
}

export function ToolLogo({ icon, name }: ToolLogoProps) {
  if (
    icon &&
    (icon.startsWith('http://') ||
      icon.startsWith('https://') ||
      icon.startsWith('/') ||
      icon.startsWith('data:'))
  ) {
    return (
      <img
        src={icon}
        alt={name || ''}
        className="about-tool-logo-img"
        width={20}
        height={20}
        style={{ width: 20, height: 20, objectFit: 'contain', display: 'block' }}
        draggable={false}
      />
    )
  }

  switch (icon) {
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M8.5 2.5h3.5v6.5H8.5a3.25 3.25 0 0 1 0-6.5z"
            fill="#F24E1E"
          />
          <path
            d="M12 2.5h3.5a3.25 3.25 0 0 1 0 6.5H12V2.5z"
            fill="#FF7262"
          />
          <path
            d="M12 9h3.5a3.25 3.25 0 1 1 0 6.5H12V9z"
            fill="#1ABCFE"
          />
          <path
            d="M8.5 9H12v6.5H8.5a3.25 3.25 0 0 1 0-6.5z"
            fill="#A259FF"
          />
          <path
            d="M8.5 15.5H12v3.25a3.25 3.25 0 1 1-3.5-3.25z"
            fill="#0ACF83"
          />
        </svg>
      )

    case 'ibispaint':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#1D6FE8" />
          <path
            d="M15.8 6.4c.5-.5 1.3-.5 1.8 0s.5 1.3 0 1.8l-5.9 5.9-2.5.7.7-2.5 5.9-5.9z"
            fill="#FFFFFF"
          />
          <path
            d="M8.4 15.6c-.7.7-1.6 1.7-2.2 2 .9-.1 2.2-.5 2.9-1.2.4-.4.4-1 0-1.3-.2-.2-.5-.1-.7.5z"
            fill="#93C5FD"
          />
        </svg>
      )

    case 'clipstudio':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#14130E" />
          <circle
            cx="12"
            cy="12"
            r="6.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeDasharray="24 7"
          />
          <path
            d="M12 7.2l2.3 5.2-2.3 4.4-2.3-4.4L12 7.2z"
            fill="#FFFFFF"
          />
          <circle cx="12" cy="11.8" r="0.9" fill="#14130E" />
        </svg>
      )

    case 'aseprite':
      return (
        <svg viewBox="0 0 16 16" width="20" height="20" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="1" width="10" height="1" fill="#4B4358" />
          <rect x="2" y="2" width="1" height="1" fill="#4B4358" />
          <rect x="13" y="2" width="1" height="1" fill="#4B4358" />
          <rect x="1" y="3" width="1" height="9" fill="#4B4358" />
          <rect x="14" y="3" width="1" height="9" fill="#4B4358" />
          <rect x="2" y="12" width="1" height="1" fill="#4B4358" />
          <rect x="13" y="12" width="1" height="1" fill="#4B4358" />
          <rect x="3" y="13" width="10" height="1" fill="#4B4358" />
          <rect x="3" y="2" width="10" height="10" fill="#FFFFFF" />
          <rect x="2" y="3" width="1" height="9" fill="#FFFFFF" />
          <rect x="13" y="3" width="1" height="9" fill="#FFFFFF" />
          <rect x="3" y="11" width="10" height="2" fill="#8B9BB4" />
          <rect x="5" y="5" width="1" height="3" fill="#4B4358" />
          <rect x="10" y="5" width="1" height="3" fill="#4B4358" />
        </svg>
      )

    case 'affinity':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M11.2 3.2a1 1 0 0 1 1.7 0l8.1 13.7a1 1 0 0 1-.86 1.51H3.86a1 1 0 0 1-.86-1.51L11.2 3.2z"
            fill="#1B72E8"
          />
          <path
            d="M12.05 7.4l4.55 7.7H9.9l2.15-3.65-1.2-2.05 1.2-2z"
            fill="#FFFFFF"
          />
          <path
            d="M7.5 15.1h11l1.2 2H6.3l1.2-2z"
            fill="#7DD3FC"
          />
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
  }
}
