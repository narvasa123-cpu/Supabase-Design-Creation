import { useNavigate } from 'react-router';
import { Flower2, ShoppingBag, Truck, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RosePetalBackground } from '../components/RosePetalBackground';

export function HomePage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const features = [
    {
      icon: Flower2,
      title: 'Fresh Flowers',
      description: 'Handpicked daily from the best gardens',
    },
    {
      icon: ShoppingBag,
      title: 'Easy Ordering',
      description: 'Browse and order with just a few clicks',
    },
    {
      icon: Truck,
      title: 'Fast Delivery',
      description: 'Same-day delivery across the city',
    },
    {
      icon: Heart,
      title: 'Made with Love',
      description: 'Every bouquet crafted with care',
    },
  ];

  const handleGetStarted = () => {
    if (currentUser) {
      if (currentUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/shop');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen rose-petal-pattern relative">
      <RosePetalBackground />
      
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="text-center">
          <Flower2 className="w-20 h-20 text-pink-600 mx-auto mb-6" />
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Welcome to Bloom Shop
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Discover beautiful, handcrafted bouquets for every occasion. 
            Fresh flowers delivered with love to your doorstep.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleGetStarted}
              className="bg-pink-600 text-white px-8 py-4 rounded-lg text-lg hover:bg-pink-700 transition transform hover:scale-105"
            >
              {currentUser ? 'Continue Shopping' : 'Get Started'}
            </button>
            {!currentUser && (
              <button
                onClick={() => navigate('/signup')}
                className="bg-white border-2 border-pink-600 text-pink-600 px-8 py-4 rounded-lg text-lg hover:bg-pink-50 transition transform hover:scale-105"
              >
                Create Account
              </button>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-lg p-6 text-center hover:shadow-xl transition"
            >
              <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-24 bg-white rounded-2xl shadow-xl p-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Brighten Someone's Day?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Explore our collection of stunning bouquets and send love today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
            <button
              onClick={() => navigate('/shop')}
              className="bg-pink-600 text-white px-8 py-3 rounded-lg hover:bg-pink-700 transition"
            >
              Browse Bouquets
            </button>
            <button
              onClick={() => navigate('/delivery/login')}
              className="bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition"
            >
              Delivery Portal
            </button>
            <button
              onClick={() => navigate('/cashier/login')}
              className="bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition"
            >
              Cashier Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}