import { Outlet, useLocation } from 'react-router';
import { Navbar } from './Navbar';

export function RootLayout() {
  const location = useLocation();
  const hideNavbar = location.pathname === '/login' || location.pathname === '/delivery/login';

  return (
    <div className="min-h-screen bg-gray-50">
      {!hideNavbar && <Navbar />}
      <Outlet />
    </div>
  );
}