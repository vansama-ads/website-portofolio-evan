import { BottomNav } from './components/BottomNav'
import { CursorTracker } from './components/CursorTracker'
import { PortfolioProvider } from './context/PortfolioContext'
import { useRouter } from './lib/router'
import { AboutPage } from './pages/AboutPage'
import { AdminPage } from './pages/AdminPage'
import { CertificatesPage } from './pages/CertificatesPage'
import { ContactPage } from './pages/ContactPage'
import { HomePage } from './pages/HomePage'
import { WorkDetailPage } from './pages/WorkDetailPage'
import { WorksPage } from './pages/WorksPage'

function AppContent() {
  const { pathname, navigate } = useRouter()

  const isAdmin = pathname === '/admin'

  const renderPage = () => {
    if (isAdmin) {
      return <AdminPage onNavigate={navigate} />
    }
    if (pathname === '/') {
      return <HomePage onNavigate={navigate} />
    }
    if (pathname === '/work') {
      return <WorksPage onNavigate={navigate} />
    }
    if (pathname.startsWith('/work/')) {
      const slug = decodeURIComponent(pathname.slice('/work/'.length))
      return <WorkDetailPage slug={slug} onNavigate={navigate} />
    }
    if (pathname === '/certificates') {
      return <CertificatesPage onNavigate={navigate} />
    }
    if (pathname === '/about') {
      return <AboutPage onNavigate={navigate} />
    }
    if (pathname === '/contact') {
      return <ContactPage onNavigate={navigate} />
    }
    return <HomePage onNavigate={navigate} />
  }

  return (
    <>
      {renderPage()}
      {!isAdmin && <BottomNav pathname={pathname} onNavigate={navigate} />}
      <CursorTracker />
    </>
  )
}

function App() {
  return (
    <PortfolioProvider>
      <AppContent />
    </PortfolioProvider>
  )
}

export default App
