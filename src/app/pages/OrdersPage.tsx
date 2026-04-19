import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { orders, orderItems, bouquets, orderStatuses, deliveries, payments, paymentReceipts, reviews, customers } from '../data/mockData';
import { Package, Truck, CheckCircle, Download, Star, MessageSquare } from 'lucide-react';

export function OrdersPage() {
  const { getCustomerId } = useAuth();
  const customerId = getCustomerId();
  const [reviewingOrder, setReviewingOrder] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const customerOrders = orders.filter(o => o.customer_id === customerId);

  const getOrderDetails = (orderId: number) => {
    const items = orderItems.filter(oi => oi.order_id === orderId);
    const status = orderStatuses.find(os => os.order_id === orderId);
    const delivery = deliveries.find(d => d.order_id === orderId);
    const payment = payments.find(p => p.order_id === orderId);
    const receipt = payment ? paymentReceipts.find(pr => pr.payment_id === payment.payment_id) : null;
    return { items, status, delivery, payment, receipt };
  };

  const getOrderReviews = (orderId: number) => {
    const items = orderItems.filter(oi => oi.order_id === orderId);
    const bouquetIds = items.map(item => item.bouquet_id);
    return reviews.filter(r => r.customer_id === customerId && bouquetIds.includes(r.bouquet_id));
  };

  const handleSubmitReview = (orderId: number, bouquetId: number) => {
    // In a real app, this would submit to the database
    alert(`Review submitted for bouquet #${bouquetId}: ${rating} stars - ${reviewText}`);
    setReviewingOrder(null);
    setRating(5);
    setReviewText('');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'Shipping':
        return <Truck className="w-6 h-6 text-blue-600" />;
      default:
        return <Package className="w-6 h-6 text-orange-600" />;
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        {customerOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600 mb-4">You haven't placed any orders yet.</p>
            <a
              href="/shop"
              className="inline-block bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition"
            >
              Start Shopping
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {customerOrders.map(order => {
              const { items, status, delivery, payment, receipt } = getOrderDetails(order.order_id);
              const orderReviews = getOrderReviews(order.order_id);
              const canReview = status?.status === 'Completed';

              return (
                <div key={order.order_id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="bg-gray-50 px-6 py-4 border-b">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-600">Order #{order.order_id}</p>
                        <p className="text-sm text-gray-600">
                          Placed on {new Date(order.order_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {status && (
                          <>
                            {getStatusIcon(status.status)}
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(status.status)}`}>
                              {status.status}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-2">Order Items</h3>
                        <div className="space-y-2">
                          {items.map(item => {
                            const bouquet = bouquets.find(b => b.bouquet_id === item.bouquet_id);
                            const hasReview = orderReviews.some(r => r.bouquet_id === item.bouquet_id);
                            
                            return (
                              <div key={item.order_item_id}>
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">
                                    {bouquet?.bouquet_name} x{item.quantity}
                                  </span>
                                  <span className="font-medium">₱{item.price.toFixed(2)}</span>
                                </div>
                                {canReview && !hasReview && (
                                  <button
                                    onClick={() => setReviewingOrder(order.order_id)}
                                    className="text-xs text-pink-600 hover:text-pink-700 flex items-center gap-1 mt-1"
                                  >
                                    <MessageSquare className="w-3 h-3" />
                                    Write a review
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-800 mb-2">Delivery Information</h3>
                        {delivery && (
                          <div className="space-y-1 text-sm">
                            <p className="text-gray-600">
                              <span className="font-medium">Address:</span> {delivery.delivery_address}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-medium">Delivery Date:</span>{' '}
                              {new Date(delivery.delivery_date).toLocaleDateString()}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-medium">Status:</span> {delivery.delivery_status}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border-t pt-4 flex justify-between items-center">
                      <div>
                        {payment && (
                          <div className="text-sm space-y-1">
                            <p className="text-gray-600">
                              <span className="font-medium">Payment Method:</span> {payment.payment_method}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-medium">Payment Status:</span>{' '}
                              <span className={payment.payment_status === 'Paid' ? 'text-green-600' : 'text-orange-600'}>
                                {payment.payment_status}
                              </span>
                            </p>
                            {receipt && (
                              <div className="flex items-center gap-2 mt-2">
                                <a
                                  href={receipt.receipt_file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
                                >
                                  <Download className="w-4 h-4" />
                                  Download Receipt ({receipt.receipt_number})
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="text-2xl font-bold text-pink-600">₱{order.total_amount.toFixed(2)}</p>
                      </div>
                    </div>

                    {/* Review Form */}
                    {reviewingOrder === order.order_id && (
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-semibold text-gray-800 mb-3">Write a Review</h4>
                        <div className="mb-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                onClick={() => setRating(star)}
                                className="focus:outline-none"
                              >
                                <Star
                                  className={`w-8 h-8 ${
                                    star <= rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="mb-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Review</label>
                          <textarea
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            rows={3}
                            placeholder="Share your experience..."
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSubmitReview(order.order_id, items[0].bouquet_id)}
                            className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition text-sm"
                          >
                            Submit Review
                          </button>
                          <button
                            onClick={() => setReviewingOrder(null)}
                            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}