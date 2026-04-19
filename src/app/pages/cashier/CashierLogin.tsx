import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Flower2, ShoppingBag } from 'lucide-react';
import { RosePetalBackground } from '../../components/RosePetalBackground';

export function CashierLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (login(username, password)) {
      // Verify it's a cashier account
      const isCashier = username.startsWith('cashier');
      if (isCashier) {
        navigate('/cashier/pos');
      } else {
        setError('This account is not authorized for cashier access');
      }
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen rose-petal-pattern relative flex items-center justify-center p-4">
      <RosePetalBackground />

      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <Flower2 className="w-16 h-16 text-pink-600" />
            <ShoppingBag className="w-8 h-8 text-pink-600 absolute -bottom-1 -right-1 bg-white rounded-full p-1" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Cashier Portal</h1>
          <p className="text-gray-600 mt-2">Point of Sale System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cashier ID
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Enter your cashier ID"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-md text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-pink-600 text-white py-2 rounded-md hover:bg-pink-700 transition"
          >
            Login to POS
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-md text-sm text-gray-600">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <p>Cashier 1: <span className="font-mono">cashier1</span> / <span className="font-mono">cashier123</span></p>
          <p>Cashier 2: <span className="font-mono">cashier2</span> / <span className="font-mono">cashier123</span></p>
        </div>

        <div className="mt-4 text-center space-y-2">
          <button
            onClick={() => navigate('/login')}
            className="text-sm text-gray-600 hover:text-pink-600 hover:underline block"
          >
            Back to customer login
          </button>
        </div>
      </div>
    </div>
  );
}
