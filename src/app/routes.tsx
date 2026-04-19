import { createBrowserRouter, Navigate } from 'react-router';
import { RootLayout } from './components/RootLayout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ShopPage } from './pages/ShopPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminBouquets } from './pages/admin/AdminBouquets';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminSuppliers } from './pages/admin/AdminSuppliers';
import { DeliveryDashboard } from './pages/delivery/DeliveryDashboard';
import { DeliveryLogin } from './pages/delivery/DeliveryLogin';
import { CashierLogin } from './pages/cashier/CashierLogin';
import { CashierPOS } from './pages/cashier/CashierPOS';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'login', Component: LoginPage },
      { path: 'signup', Component: SignupPage },
      { path: 'shop', Component: ShopPage },
      { path: 'cart', Component: CartPage },
      { path: 'checkout', Component: CheckoutPage },
      { path: 'orders', Component: OrdersPage },
      { path: 'admin/dashboard', Component: AdminDashboard },
      { path: 'admin/bouquets', Component: AdminBouquets },
      { path: 'admin/orders', Component: AdminOrders },
      { path: 'admin/inventory', Component: AdminInventory },
      { path: 'admin/suppliers', Component: AdminSuppliers },
      { path: 'delivery/login', Component: DeliveryLogin },
      { path: 'delivery/dashboard', Component: DeliveryDashboard },
      { path: 'cashier/login', Component: CashierLogin },
      { path: 'cashier/pos', Component: CashierPOS },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);