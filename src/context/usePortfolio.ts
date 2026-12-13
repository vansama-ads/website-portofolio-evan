import { createContext, useContext } from 'react'
import type { PortfolioSnapshot } from '../services/portfolioService'

export interface PortfolioContextValue {
  data: PortfolioSnapshot
  loading: boolean
  refresh: () => Promise<void>
}

export const PortfolioContext = createContext<PortfolioContextValue | null>(null)

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext)
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider')
  }
  return ctx
}
