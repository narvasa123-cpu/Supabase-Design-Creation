import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Truck } from 'lucide-react';
import { RosePetalBackground } from '../../components/RosePetalBackground';
import { deliveryStaff, type DeliveryStaff } from '../../data/mockData';
import { supabase } from '../../../lib/supabase';

function normalizeDeliveryStaff(row: Record<string, unknown>): DeliveryStaff {
  return {
    created_at: typeof row.created_at === 'string' ? row.created_at : undefined,
    delivery_staff_id:
      typeof row.delivery_staff_id === 'number' ? row.delivery_staff_id : Number(row.delivery_staff_id),
    full_name: typeof row.full_name === 'string' ? row.full_name : '',
    password: typeof row.password === 'string' ? row.password : '',
    phone: typeof row.phone === 'string' ? row.phone : '',
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : undefined,
    username: typeof row.username === 'string' ? row.username : '',
  };
}

export function DeliveryLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const normalizedUsername = username.trim();
    let staff: DeliveryStaff | null = null;

    if (supabase) {
      const { data, error: loginError } = await supabase
        .from('delivery_staff')
        .select('*')
        .eq('username', normalizedUsername)
        .eq('password', password)
        .maybeSingle();

      if (data) {
        staff = normalizeDeliveryStaff(data as Record<string, unknown>);
      } else if (loginError && loginError.code !== 'PGRST116') {
        setError(`Live login failed: ${loginError.message}`);
      }
    }

    if (!staff) {
      staff =
        deliveryStaff.find(
          (candidate) =>
            candidate.username.toLowerCase() === normalizedUsername.toLowerCase() &&
            candidate.password === password
        ) ?? null;
    }

    setIsSubmitting(false);

    if (!staff) {
      setError((current) => current || 'Invalid credentials');
      return;
    }

    sessionStorage.setItem('deliveryStaff', JSON.stringify(staff));
    navigate('/delivery/dashboard');
  };

  return (
    <div className="min-h-screen rose-petal-pattern relative flex items-center justify-center p-4">
      <RosePetalBackground />

      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-8">
          <Truck className="w-16 h-16 text-pink-600 mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">Delivery Portal</h1>
          <p className="text-gray-600 mt-2">Login to manage deliveries</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Enter your username"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-md text-sm">{error}</div>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-pink-600 text-white py-2 rounded-md hover:bg-pink-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-sm text-pink-600 hover:text-pink-700 hover:underline"
          >
            Back to Customer/Admin Login
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-md text-sm text-gray-600">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <p>
            Rider 1: <span className="font-mono">rider1</span> / <span className="font-mono">rider123</span>
          </p>
          <p>
            Rider 2: <span className="font-mono">rider2</span> / <span className="font-mono">rider123</span>
          </p>
          <p>
            Rider 3: <span className="font-mono">rider3</span> / <span className="font-mono">rider123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
