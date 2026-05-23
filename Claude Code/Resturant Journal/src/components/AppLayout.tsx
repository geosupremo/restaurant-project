import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import AuthGuard from '../features/auth/AuthGuard'

export default function AppLayout() {
  return (
    <AuthGuard>
      <div className="flex flex-col min-h-svh bg-stone-50 pb-20">
        <Outlet />
      </div>
      <BottomNav />
    </AuthGuard>
  )
}
