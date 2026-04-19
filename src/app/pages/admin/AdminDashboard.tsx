import { orders, bouquets, inventory, customers } from '../../data/mockData';
import { ShoppingBag, Package, Users, TrendingUp } from 'lucide-react';

export function AdminDashboard() {
  const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0);
  const totalOrders = orders.length;
  const totalCustomers = customers.length;
  const totalProducts = bouquets.length;

  const recentOrders = orders.slice(-5).reverse();

  const stats = [
    {
      title: 'Total Revenue',
      value: `₱${totalRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      title: 'Total Orders',
      value: totalOrders,
      icon: ShoppingBag,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Customers',
      value: totalCustomers,
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'bg-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Orders</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => {
                  const customer = customers.find(c => c.customer_id === order.customer_id);
                  return (
                    <tr key={order.order_id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm">#{order.order_id}</td>
                      <td className="py-3 px-4 text-sm">{customer?.customer_name}</td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(order.order_date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-pink-600">
                        ₱{order.total_amount.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Low Stock Alert</h2>
          <div className="space-y-3">
            {inventory
              .filter(inv => inv.stock_quantity < 70)
              .map(inv => {
                const bouquet = bouquets.find(b => b.flower_id === inv.flower_id);
                return (
                  <div key={inv.inventory_id} className="flex justify-between items-center p-3 bg-orange-50 rounded-md">
                    <span className="text-sm font-medium text-gray-800">{bouquet?.bouquet_name}</span>
                    <span className="text-sm text-orange-600 font-semibold">
                      {inv.stock_quantity} units remaining
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
