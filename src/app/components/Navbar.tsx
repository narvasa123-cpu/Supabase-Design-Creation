import { Link } from 'react-router';
import { ShoppingCart, LogOut, User, Flower2, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import { notifications } from '../data/mockData';

export function Navbar() {
  const { currentUser, logout } = useAuth();
  const { getCartTotal } = useCart();
  const cartTotal = getCartTotal();
  const [showNotifications, setShowNotifications] = useState(false);

  const userNotifications = currentUser 
    ? notifications.filter(n => n.user_id === currentUser.user_id)
    : [];
  const unreadCount = userNotifications.filter(n => !n.is_read).length;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <Flower2 className="w-8 h-8 text-pink-600" />
            <span className="text-2xl font-bold text-pink-600">Bloom Shop</span>
          </Link>

          <div className="flex items-center gap-6">
            {currentUser ? (
              <>
                {currentUser.role === 'customer' ? (
                  <>
                    <Link to="/shop" className="text-gray-700 hover:text-pink-600 transition">
                      Shop
                    </Link>
                    <Link to="/orders" className="text-gray-700 hover:text-pink-600 transition">
                      My Orders
                    </Link>
                    <Link to="/cart" className="relative text-gray-700 hover:text-pink-600 transition">
                      <ShoppingCart className="w-6 h-6" />
                      {cartTotal > 0 && (
                        <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {cartTotal}
                        </span>
                      )}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/admin/dashboard" className="text-gray-700 hover:text-pink-600 transition">
                      Dashboard
                    </Link>
                    <Link to="/admin/bouquets" className="text-gray-700 hover:text-pink-600 transition">
                      Bouquets
                    </Link>
                    <Link to="/admin/orders" className="text-gray-700 hover:text-pink-600 transition">
                      Orders
                    </Link>
                    <Link to="/admin/inventory" className="text-gray-700 hover:text-pink-600 transition">
                      Inventory
                    </Link>
                    <Link to="/admin/suppliers" className="text-gray-700 hover:text-pink-600 transition">
                      Suppliers
                    </Link>
                    <Link to="/delivery/dashboard" className="text-gray-700 hover:text-pink-600 transition">
                      Delivery
                    </Link>
                  </>
                )}

                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative text-gray-700 hover:text-pink-600 transition"
                  >
                    <Bell className="w-6 h-6" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <>
                      <div 
                        className="fixed inset-0" 
                        onClick={() => setShowNotifications(false)}
                      />
                      <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                        <div className="p-4 border-b">
                          <h3 className="font-semibold text-gray-800">Notifications</h3>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {userNotifications.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">
                              No notifications
                            </div>
                          ) : (
                            userNotifications.map(notification => (
                              <div
                                key={notification.notification_id}
                                className={`p-4 border-b hover:bg-gray-50 ${
                                  !notification.is_read ? 'bg-blue-50' : ''
                                }`}
                              >
                                <p className="text-sm text-gray-800">{notification.message}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(notification.notification_date).toLocaleString()}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 text-gray-700">
                  <User className="w-5 h-5" />
                  <span>{currentUser.username}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 text-gray-700 hover:text-pink-600 transition"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}