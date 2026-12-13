interface BottomNavProps {
  pathname: string
  onNavigate: (to: string) => void
}

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Works', to: '/work' },
  { label: 'Certificates', to: '/certificates' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function BottomNav({ pathname, onNavigate }: BottomNavProps) {
  const isItemActive = (to: string) => {
    if (to === '/') return pathname === '/'
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  return (
    <div className="fl-nav-wrap">
      <nav aria-label="Primary Navigation" className="fl-nav-glass">
        {navItems.map((item) => {
          const active = isItemActive(item.to)
          return (
            <a
              key={item.to}
              href={item.to}
              aria-current={active ? 'page' : undefined}
              className={`fl-nav-link${active ? ' active' : ''}`}
              onClick={(e) => {
                e.preventDefault()
                onNavigate(item.to)
              }}
            >
              {item.label}
            </a>
          )
        })}
      </nav>
    </div>
  )
}
