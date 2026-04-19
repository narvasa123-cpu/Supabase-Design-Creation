import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useCatalogData } from '../data/catalog';
import { Trash2, Plus, Minus, Tag } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();
  const { bouquets, discounts, error, isLoading, source } = useCatalogData();
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [promoError, setPromoError] = useState('');

  const cartItems = cart.map(item => {
    const bouquet = bouquets.find(b => b.bouquet_id === item.bouquet_id);
    return { ...item, bouquet };
  });

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.bouquet?.bouquet_price || 0) * item.quantity,
    0
  );

  const discount = subtotal * (appliedDiscount / 100);
  const total = subtotal - discount;

  const applyPromoCode = () => {
    setPromoError('');
    const promo = discounts.find(d => d.promo_code === promoCode.toUpperCase());
    
    if (!promo) {
      setPromoError('Invalid promo code');
      return;
    }

    const today = new Date('2026-03-11');
    const startDate = new Date(promo.start_date);
    const endDate = new Date(promo.end_date);

    if (today < startDate || today > endDate) {
      setPromoError('Promo code has expired');
      return;
    }

    setAppliedDiscount(promo.discount_percent);
    setPromoError('');
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (cart.length > 0 && isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading cart items...</h2>
          <p className="text-gray-600">Fetching the latest bouquet prices from Supabase.</p>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
          <button
            onClick={() => navigate('/shop')}
            className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        {source === 'mock' && error && (
          <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Showing local sample catalog data because Supabase loading failed: {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => {
              if (!item.bouquet) return null;

              return (
                <div key={item.bouquet_id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex gap-6">
                    <div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
                      <ImageWithFallback
                        src={item.bouquet.image || ''}
                        alt={item.bouquet.bouquet_name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        {item.bouquet.bouquet_name}
                      </h3>
                      <p className="text-2xl font-bold text-pink-600 mb-4">
                        ₱{item.bouquet.bouquet_price.toFixed(2)}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => updateQuantity(item.bouquet_id, item.quantity - 1)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-lg font-semibold w-8 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.bouquet_id, item.quantity + 1)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.bouquet_id)}
                          className="text-red-600 hover:text-red-700 transition"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₱{subtotal.toFixed(2)}</span>
                </div>

                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({appliedDiscount}%)</span>
                    <span>-₱{discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-pink-600">₱{total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="Enter code"
                  />
                  <button
                    onClick={applyPromoCode}
                    className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-900 transition"
                  >
                    <Tag className="w-4 h-4" />
                  </button>
                </div>
                {promoError && (
                  <p className="text-red-600 text-sm mt-1">{promoError}</p>
                )}
                {appliedDiscount > 0 && (
                  <p className="text-green-600 text-sm mt-1">Promo code applied!</p>
                )}
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-pink-600 text-white py-3 rounded-md hover:bg-pink-700 transition"
              >
                Proceed to Checkout
              </button>

              <button
                onClick={() => navigate('/shop')}
                className="w-full mt-3 bg-gray-200 text-gray-800 py-3 rounded-md hover:bg-gray-300 transition"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
