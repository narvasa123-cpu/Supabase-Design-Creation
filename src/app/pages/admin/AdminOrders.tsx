import { useState } from 'react';
import { orders, orderItems, bouquets, customers, orderStatuses, deliveries, payments } from '../../data/mockData';
import { Eye, Package, Truck, CheckCircle } from 'lucide-react';

export function AdminOrders() {
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);

  const getOrderDetails = (orderId: number) => {
    const items = orderItems.filter(oi => oi.order_id === orderId);
    const status = orderStatuses.find(os => os.order_id === orderId);
    const delivery = deliveries.find(d => d.order_id === orderId);
    const payment = payments.find(p => p.order_id === orderId);
    const order = orders.find(o => o.order_id === orderId);
    const customer = customers.find(c => c.customer_id === order?.customer_id);
    return { items, status, delivery, payment, order, customer };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Shipping':
        return <Truck className="w-5 h-5 text-blue-600" />;
      default:
        return <Package className="w-5 h-5 text-orange-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Shipping':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-orange-100 text-orange-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Orders</h1>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Payment</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const customer = customers.find(c => c.customer_id === order.customer_id);
                  const status = orderStatuses.find(os => os.order_id === order.order_id);
                  const payment = payments.find(p => p.order_id === order.order_id);

                  return (
                    <tr key={order.order_id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium">#{order.order_id}</td>
                      <td className="py-3 px-4 text-sm">{customer?.customer_name}</td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(order.order_date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-pink-600">
                        ₱{order.total_amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {status && (
                          <span className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${getStatusColor(status.status)}`}>
                            {getStatusIcon(status.status)}
                            {status.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          payment?.payment_status === 'Paid' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {payment?.payment_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <button
                          onClick={() => setSelectedOrder(order.order_id)}
                          className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4">
                <h2 className="text-2xl font-bold text-gray-800">Order Details #{selectedOrder}</h2>
              </div>

              <div className="p-6">
                {(() => {
                  const { items, status, delivery, payment, order, customer } = getOrderDetails(selectedOrder);
                  
                  return (
                    <div className="space-y-6">
                      {/* Customer Info */}
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-3">Customer Information</h3>
                        <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                          <p><span className="font-medium">Name:</span> {customer?.customer_name}</p>
                          <p><span className="font-medium">Email:</span> {customer?.email}</p>
                          <p><span className="font-medium">Phone:</span> {customer?.phone}</p>
                          <p><span className="font-medium">Address:</span> {customer?.address}</p>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-3">Order Items</h3>
                        <div className="bg-gray-50 rounded-lg p-4">
                          {items.map(item => {
                            const bouquet = bouquets.find(b => b.bouquet_id === item.bouquet_id);
                            return (
                              <div key={item.order_item_id} className="flex justify-between py-2 border-b last:border-0">
                                <span className="text-sm">{bouquet?.bouquet_name} x{item.quantity}</span>
                                <span className="text-sm font-medium">₱{item.price.toFixed(2)}</span>
                              </div>
                            );
                          })}
                          <div className="flex justify-between pt-3 mt-3 border-t">
                            <span className="font-semibold">Total</span>
                            <span className="font-bold text-pink-600">₱{order?.total_amount.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Payment & Delivery */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h3 className="font-semibold text-gray-800 mb-3">Payment</h3>
                          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                            <p><span className="font-medium">Method:</span> {payment?.payment_method}</p>
                            <p><span className="font-medium">Status:</span> {payment?.payment_status}</p>
                            <p><span className="font-medium">Amount:</span> ₱{payment?.amount.toFixed(2)}</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold text-gray-800 mb-3">Delivery</h3>
                          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                            <p><span className="font-medium">Address:</span> {delivery?.delivery_address}</p>
                            <p><span className="font-medium">Date:</span> {delivery && new Date(delivery.delivery_date).toLocaleDateString()}</p>
                            <p><span className="font-medium">Status:</span> {delivery?.delivery_status}</p>
                          </div>
                        </div>
                      </div>

                      {/* Status Update */}
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-3">Update Status</h3>
                        <div className="flex gap-3">
                          <select className="flex-1 px-4 py-2 border border-gray-300 rounded-md">
                            <option>Processing</option>
                            <option>Shipping</option>
                            <option>Completed</option>
                          </select>
                          <button className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition">
                            Update
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-4">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-full bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
