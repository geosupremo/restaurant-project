import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AppLayout from './components/AppLayout'
import AuthGuard from './features/auth/AuthGuard'
import LoginPage from './features/auth/LoginPage'
import LandingPage from './features/landing/LandingPage'
import FeedPage from './features/entries/FeedPage'
import EntryDetailPage from './features/entries/EntryDetailPage'
import FullEntryForm from './features/capture/FullEntryForm'
import SearchPage from './features/search/SearchPage'
import MapPage from './features/map/MapPage'
import SettingsPage from './features/auth/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route element={<AppLayout />}>
            <Route index element={<FeedPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          {/* Full-screen routes without bottom nav */}
          <Route path="/entry/new" element={<AuthGuard><FullEntryForm /></AuthGuard>} />
          <Route path="/entry/:id" element={<AuthGuard><EntryDetailPage /></AuthGuard>} />
          <Route path="/entry/:id/edit" element={<AuthGuard><FullEntryForm /></AuthGuard>} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
