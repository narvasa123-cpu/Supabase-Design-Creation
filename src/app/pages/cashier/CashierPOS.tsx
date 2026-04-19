import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { bouquets, flowers, cashiers } from '../../data/mockData';
import {
  ShoppingBag,
  Trash2,
  CreditCard,
  Banknote,
  Plus,
  Minus,
  Search,
  LogOut,
  Receipt,
  History
} from 'lucide-react';
import { RosePetalBackground } from '../../components/RosePetalBackground';

interface CartItem {
  bouquet_id: number;
  bouquet_name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface SaleRecord {
  sale_id: string;
  timestamp: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  payment_method: string;
  cashier_name: string;
}

export function CashierPOS() {
  const { currentUser, getCashierId, logout } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [salesHistory, setSalesHistory] = useState<SaleRecord[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'gcash' | 'card'>('cash');
  const [cashReceived, setCashReceived] = useState('');

  // Get current cashier info
  const cashierId = getCashierId();
  const cashierInfo = cashiers.find(c => c.cashier_id === cashierId);

  // Filter bouquets based on search
  const filteredBouquets = useMemo(() => {
    if (!searchQuery) return bouquets;
    const query = searchQuery.toLowerCase();
    return bouquets.filter(b =>
      b.bouquet_name.toLowerCase().includes(query) ||
      flowers.find(f => f.flower_id === b.flower_id)?.flower_name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal;

  const addToCart = (bouquetId: number) => {
    const bouquet = bouquets.find(b => b.bouquet_id === bouquetId);
    if (!bouquet) return;

    const existingItem = cart.find(item => item.bouquet_id === bouquetId);
    if (existingItem) {
      setCart(cart.map(item =>
        item.bouquet_id === bouquetId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        bouquet_id: bouquet.bouquet_id,
        bouquet_name: bouquet.bouquet_name,
        price: bouquet.bouquet_price,
        quantity: 1,
        image: bouquet.image
      }]);
    }
  };

  const updateQuantity = (bouquetId: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.bouquet_id === bouquetId) {
        const newQuantity = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (bouquetId: number) => {
    setCart(cart.filter(item => item.bouquet_id !== bouquetId));
  };

  const completeSale = () => {
    if (cart.length === 0) return;

    const sale: SaleRecord = {
      sale_id: `SALE-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      items: [...cart],
      subtotal,
      total,
      payment_method: paymentMethod,
      cashier_name: cashierInfo?.full_name || 'Unknown'
    };

    setSalesHistory([sale, ...salesHistory]);
    setCart([]);
    setShowPaymentModal(false);
    setCashReceived('');
    setPaymentMethod('cash');
  };

  const handleLogout = () => {
    logout();
    navigate('/cashier/login');
  };

  const change = cashReceived ? parseFloat(cashReceived) - total : 0;

  return (
    <div className="min-h-screen rose-petal-pattern relative">
      <RosePetalBackground />

      {/* Header */}
      <div className="bg-gradient-to-r from-pink-600 to-pink-500 text-white shadow-lg relative z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Point of Sale</h1>
                <p className="text-pink-100 text-sm">Cashier: {cashierInfo?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
              >
                <History className="w-5 h-5" />
                <span>Sales History</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bouquets..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Product Grid */}
            {!showHistory ? (
              <div className="bg-white rounded-lg shadow-md p-4">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Available Bouquets</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto">
                  {filteredBouquets.map((bouquet) => {
                    const flower = flowers.find(f => f.flower_id === bouquet.flower_id);
                    return (
                      <button
                        key={bouquet.bouquet_id}
                        onClick={() => addToCart(bouquet.bouquet_id)}
                        className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-4 hover:shadow-lg transition border-2 border-transparent hover:border-pink-300 text-left"
                      >
                        {bouquet.image && (
                          <img
                            src={bouquet.image}
                            alt={bouquet.bouquet_name}
                            className="w-full h-32 object-cover rounded-md mb-3"
                          />
                        )}
                        <h3 className="font-semibold text-gray-800 text-sm mb-1">{bouquet.bouquet_name}</h3>
                        <p className="text-xs text-gray-600 mb-2">{flower?.flower_name}</p>
                        <p className="text-lg font-bold text-pink-600">₱{bouquet.bouquet_price}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Sales History</h2>
                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  {salesHistory.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No sales recorded yet</p>
                  ) : (
                    salesHistory.map((sale) => (
                      <div key={sale.sale_id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="font-semibold text-gray-800">{sale.sale_id}</p>
                            <p className="text-sm text-gray-600">{sale.timestamp}</p>
                            <p className="text-sm text-gray-600">Cashier: {sale.cashier_name}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-pink-600">₱{sale.total}</p>
                            <p className="text-xs text-gray-600 uppercase">{sale.payment_method}</p>
                          </div>
                        </div>
                        <div className="border-t pt-3 space-y-2">
                          {sale.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-gray-700">{item.bouquet_name} x{item.quantity}</span>
                              <span className="font-semibold text-gray-800">₱{item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cart Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-pink-600" />
                Current Order
              </h2>

              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <ShoppingBag className="w-16 h-16 mx-auto mb-3 opacity-30" />
                  <p>No items in cart</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto">
                    {cart.map((item) => (
                      <div key={item.bouquet_id} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800 text-sm">{item.bouquet_name}</h3>
                            <p className="text-pink-600 font-bold">₱{item.price}</p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.bouquet_id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.bouquet_id, -1)}
                            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-md"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="flex-1 text-center font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.bouquet_id, 1)}
                            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-md"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <span className="font-bold text-gray-800 ml-2">₱{item.price * item.quantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 space-y-2 mb-4">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₱{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold text-gray-800">
                      <span>Total</span>
                      <span className="text-pink-600">₱{total}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="w-full bg-pink-600 text-white py-3 rounded-lg hover:bg-pink-700 transition font-semibold flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    Process Payment
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Receipt className="w-6 h-6 text-pink-600" />
              Process Payment
            </h2>

            <div className="mb-6">
              <p className="text-3xl font-bold text-pink-600 text-center mb-2">₱{total}</p>
              <p className="text-gray-600 text-center">Total Amount</p>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition ${
                      paymentMethod === 'cash'
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Banknote className="w-6 h-6" />
                    <span className="text-sm font-medium">Cash</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('gcash')}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition ${
                      paymentMethod === 'gcash'
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <CreditCard className="w-6 h-6" />
                    <span className="text-sm font-medium">GCash</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition ${
                      paymentMethod === 'card'
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <CreditCard className="w-6 h-6" />
                    <span className="text-sm font-medium">Card</span>
                  </button>
                </div>
              </div>

              {paymentMethod === 'cash' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cash Received</label>
                  <input
                    type="number"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    placeholder="Enter amount"
                  />
                  {cashReceived && change >= 0 && (
                    <p className="mt-2 text-gray-700">
                      Change: <span className="font-bold text-pink-600">₱{change.toFixed(2)}</span>
                    </p>
                  )}
                  {cashReceived && change < 0 && (
                    <p className="mt-2 text-red-600 text-sm">Insufficient amount</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setCashReceived('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={completeSale}
                disabled={paymentMethod === 'cash' && change < 0}
                className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Complete Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
