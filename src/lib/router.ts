import { useCallback, useEffect, useState } from 'react'

export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0] || '/'
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1)
  }
  return clean
}

export function useRouter() {
  const [pathname, setPathname] = useState<string>(() =>
    normalizePath(window.location.pathname)
  )

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((to: string) => {
    const target = normalizePath(to)
    if (target !== normalizePath(window.location.pathname)) {
      window.history.pushState(null, '', target)
      setPathname(target)
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [])

  return { pathname, navigate }
}
