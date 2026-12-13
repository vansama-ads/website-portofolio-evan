import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  fetchPortfolioData,
  getLocalPortfolioSnapshot,
} from '../services/portfolioService'
import type { PortfolioSnapshot } from '../services/portfolioService'
import { PortfolioContext } from './usePortfolio'

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioSnapshot>(() =>
    getLocalPortfolioSnapshot()
  )
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    const snapshot = await fetchPortfolioData()
    setData(snapshot)
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => clearTimeout(timer)
  }, [refresh])

  return (
    <PortfolioContext.Provider value={{ data, loading, refresh }}>
      {children}
    </PortfolioContext.Provider>
  )
}
