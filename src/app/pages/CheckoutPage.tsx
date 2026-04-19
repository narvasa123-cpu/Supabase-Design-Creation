import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { customers } from '../data/mockData';
import { useCatalogData } from '../data/catalog';
import { CreditCard, Smartphone, Wallet } from 'lucide-react';

export function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { getCustomerId } = useAuth();
  const navigate = useNavigate();
  const { bouquets, error, isLoading, source } = useCatalogData();
  const customerId = getCustomerId();
  const customer = customers.find(c => c.customer_id === customerId);

  const [deliveryAddress, setDeliveryAddress] = useState(customer?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('GCash');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const cartItems = cart.map(item => {
    const bouquet = bouquets.find(b => b.bouquet_id === item.bouquet_id);
    return { ...item, bouquet };
  });

  const total = cartItems.reduce(
    (sum, item) => sum + (item.bouquet?.bouquet_price || 0) * item.quantity,
    0
  );

  const handlePlaceOrder = () => {
    // In a real app, this would create an order in the database
    setOrderPlaced(true);
    setTimeout(() => {
      clearCart();
      navigate('/orders');
    }, 2000);
  };

  if (cart.length === 0 && !orderPlaced) {
    navigate('/cart');
    return null;
  }

  if (cart.length > 0 && isLoading && !orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading checkout...</h2>
          <p className="text-gray-600">Fetching the latest bouquet data from Supabase.</p>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h2>
          <p className="text-gray-600">You will be redirected to your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {source === 'mock' && error && (
          <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Showing local sample catalog data because Supabase loading failed: {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Delivery Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={customer?.customer_name || ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={customer?.email || ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={customer?.phone || ''}
                    readOnly
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Address *
                  </label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500"
                    rows={3}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Method</h2>
              
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="radio"
                    name="payment"
                    value="GCash"
                    checked={paymentMethod === 'GCash'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-pink-600"
                  />
                  <Smartphone className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">GCash</span>
                </label>

                <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="radio"
                    name="payment"
                    value="Debit Card"
                    checked={paymentMethod === 'Debit Card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-pink-600"
                  />
                  <CreditCard className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">Debit Card</span>
                </label>

                <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="radio"
                    name="payment"
                    value="Cash on Delivery"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-pink-600"
                  />
                  <Wallet className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Cash on Delivery</span>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {cartItems.map(item => {
                  if (!item.bouquet) return null;
                  return (
                    <div key={item.bouquet_id} className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {item.bouquet.bouquet_name} x{item.quantity}
                      </span>
                      <span className="font-medium">
                        ₱{(item.bouquet.bouquet_price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-3 mb-6">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-pink-600">₱{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={!deliveryAddress}
                className="w-full bg-pink-600 text-white py-3 rounded-md hover:bg-pink-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Place Order
              </button>

              <button
                onClick={() => navigate('/cart')}
                className="w-full mt-3 bg-gray-200 text-gray-800 py-3 rounded-md hover:bg-gray-300 transition"
              >
                Back to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
