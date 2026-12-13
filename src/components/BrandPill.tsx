import { usePortfolio } from '../context/usePortfolio'

interface BrandPillProps {
  onNavigate: (to: string) => void
}

export function BrandPill({ onNavigate }: BrandPillProps) {
  const { data } = usePortfolio()

  return (
    <a
      href="/"
      className="fl-brand-pill"
      onClick={(e) => {
        e.preventDefault()
        onNavigate('/')
      }}
    >
      {data.profile.brandBadge}
    </a>
  )
}
