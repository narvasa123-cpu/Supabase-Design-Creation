import { useState } from 'react';
import { useCatalogData } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Plus, Minus, Star } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { RosePetalBackground } from '../components/RosePetalBackground';

export function ShopPage() {
  const { addToCart } = useCart();
  const { bouquets, error, flowers, isLoading, reviews, source } = useCatalogData();
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({});
  const [addedToCart, setAddedToCart] = useState<number | null>(null);

  const handleQuantityChange = (bouquetId: number, change: number) => {
    setQuantities(prev => ({
      ...prev,
      [bouquetId]: Math.max(1, (prev[bouquetId] || 1) + change)
    }));
  };

  const handleAddToCart = (bouquetId: number) => {
    const quantity = quantities[bouquetId] || 1;
    addToCart(bouquetId, quantity);
    setAddedToCart(bouquetId);
    setTimeout(() => setAddedToCart(null), 2000);
    setQuantities(prev => ({ ...prev, [bouquetId]: 1 }));
  };

  const getFlowerName = (flowerId: number) => {
    return flowers.find(f => f.flower_id === flowerId)?.flower_name || '';
  };

  const getBouquetReviews = (bouquetId: number) => {
    return reviews.filter(r => r.bouquet_id === bouquetId);
  };

  const getAverageRating = (bouquetId: number) => {
    const bouquetReviews = getBouquetReviews(bouquetId);
    if (bouquetReviews.length === 0) return 0;
    const sum = bouquetReviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / bouquetReviews.length;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen rose-petal-pattern relative">
        <RosePetalBackground />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Loading bouquets...</h1>
            <p className="text-gray-600">Fetching your catalog from Supabase.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen rose-petal-pattern relative">
      <RosePetalBackground />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Beautiful Bouquets</h1>
          <p className="text-lg text-gray-600">Handcrafted with love, delivered with care</p>
        </div>

        {source === 'mock' && error && (
          <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Showing local sample data because Supabase catalog loading failed: {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bouquets.map(bouquet => {
            const quantity = quantities[bouquet.bouquet_id] || 1;
            const isAdded = addedToCart === bouquet.bouquet_id;
            const avgRating = getAverageRating(bouquet.bouquet_id);
            const reviewCount = getBouquetReviews(bouquet.bouquet_id).length;

            return (
              <div key={bouquet.bouquet_id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
                <div className="relative h-64 overflow-hidden">
                  <ImageWithFallback
                    src={bouquet.image || ''}
                    alt={bouquet.bouquet_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {bouquet.bouquet_name}
                  </h3>
                  <p className="text-gray-600 mb-2">
                    Made with fresh {getFlowerName(bouquet.flower_id)}s
                  </p>

                  {/* Rating */}
                  {reviewCount > 0 && (
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= avgRating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">
                        {avgRating.toFixed(1)} ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-pink-600">
                      ₱{bouquet.bouquet_price.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mb-4">
                    <button
                      onClick={() => handleQuantityChange(bouquet.bouquet_id, -1)}
                      className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-lg font-semibold w-8 text-center">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(bouquet.bouquet_id, 1)}
                      className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleAddToCart(bouquet.bouquet_id)}
                    className={`w-full py-3 rounded-md transition flex items-center justify-center gap-2 ${
                      isAdded
                        ? 'bg-green-600 text-white'
                        : 'bg-pink-600 text-white hover:bg-pink-700'
                    }`}
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {isAdded ? 'Added to Cart!' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
