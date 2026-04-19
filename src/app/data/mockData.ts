// Mock data based on the database schema

export interface User {
  user_id: number;
  username: string;
  password: string;
  role: 'admin' | 'customer' | 'cashier';
  created_at?: string;
  updated_at?: string;
}

export interface Cashier {
  cashier_id: number;
  user_id: number;
  full_name: string;
  phone: string;
  created_at?: string;
  updated_at?: string;
}

export interface Customer {
  customer_id: number;
  user_id: number;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  created_at?: string;
  updated_at?: string;
}

export interface Flower {
  flower_id: number;
  flower_name: string;
  color: string;
  price: number;
  created_at?: string;
  updated_at?: string;
}

export interface Bouquet {
  bouquet_id: number;
  bouquet_name: string;
  flower_id: number;
  bouquet_price: number;
  image?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Inventory {
  inventory_id: number;
  flower_id: number;
  stock_quantity: number;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  cart_id: number;
  customer_id: number;
  bouquet_id: number;
  quantity: number;
  created_at?: string;
  updated_at?: string;
}

export interface Discount {
  discount_id: number;
  promo_code: string;
  description: string;
  discount_percent: number;
  start_date: string;
  end_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface Order {
  order_id: number;
  customer_id: number;
  order_date: string;
  total_amount: number;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  order_item_id: number;
  order_id: number;
  bouquet_id: number;
  quantity: number;
  price: number;
  created_at?: string;
  updated_at?: string;
}

export interface Payment {
  payment_id: number;
  order_id: number;
  payment_method: string;
  payment_date: string;
  amount: number;
  payment_status: string;
  created_at?: string;
  updated_at?: string;
}

export interface Delivery {
  delivery_id: number;
  order_id: number;
  delivery_address: string;
  delivery_date: string;
  delivery_status: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderStatus {
  status_id: number;
  order_id: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface DeliveryStaff {
  delivery_staff_id: number;
  username: string;
  password: string;
  full_name: string;
  phone: string;
  created_at?: string;
  updated_at?: string;
}

export interface DeliveryLog {
  log_id: number;
  delivery_id: number;
  delivery_staff_id: number;
  status_update: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface Notification {
  notification_id: number;
  user_id: number;
  message: string;
  notification_date: string;
  is_read: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentReceipt {
  receipt_id: number;
  payment_id: number;
  receipt_number: string;
  issued_date: string;
  receipt_file_url: string;
  created_at?: string;
  updated_at?: string;
}

export interface FlowerInventoryExpired {
  expired_id: number;
  flower_id: number;
  quantity: number;
  expired_date: string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  created_at?: string;
  updated_at?: string;
}

export interface Review {
  review_id: number;
  customer_id: number;
  bouquet_id: number;
  rating: number;
  review_text: string;
  review_date: string;
  created_at?: string;
  updated_at?: string;
}

// Mock data
export const users: User[] = [
  { user_id: 1, username: 'admin', password: 'admin123', role: 'admin' },
  { user_id: 2, username: 'anna', password: 'anna123', role: 'customer' },
  { user_id: 3, username: 'mark', password: 'mark123', role: 'customer' },
  { user_id: 4, username: 'lisa', password: 'lisa123', role: 'customer' },
  { user_id: 5, username: 'john', password: 'john123', role: 'customer' },
  { user_id: 6, username: 'maria', password: 'maria123', role: 'customer' },
  { user_id: 7, username: 'cashier1', password: 'cashier123', role: 'cashier' },
  { user_id: 8, username: 'cashier2', password: 'cashier123', role: 'cashier' },
];

export const cashiers: Cashier[] = [
  { cashier_id: 1, user_id: 7, full_name: 'Sarah Johnson', phone: '09123450011' },
  { cashier_id: 2, user_id: 8, full_name: 'Michael Chen', phone: '09123450012' },
];

export const customers: Customer[] = [
  { customer_id: 1, user_id: 2, customer_name: 'Anna Cruz', email: 'anna@email.com', phone: '09123456701', address: 'Davao City' },
  { customer_id: 2, user_id: 3, customer_name: 'Mark Santos', email: 'mark@email.com', phone: '09123456702', address: 'Panabo City' },
  { customer_id: 3, user_id: 4, customer_name: 'Lisa Garcia', email: 'lisa@email.com', phone: '09123456703', address: 'Tagum City' },
  { customer_id: 4, user_id: 5, customer_name: 'John Reyes', email: 'john@email.com', phone: '09123456704', address: 'Digos City' },
  { customer_id: 5, user_id: 6, customer_name: 'Maria Lopez', email: 'maria@email.com', phone: '09123456705', address: 'Davao City' },
];

export const flowers: Flower[] = [
  { flower_id: 1, flower_name: 'Rose', color: 'Red', price: 120 },
  { flower_id: 2, flower_name: 'Tulip', color: 'Pink', price: 100 },
  { flower_id: 3, flower_name: 'Sunflower', color: 'Yellow', price: 90 },
  { flower_id: 4, flower_name: 'Lily', color: 'White', price: 110 },
  { flower_id: 5, flower_name: 'Orchid', color: 'Purple', price: 150 },
  { flower_id: 6, flower_name: 'Daisy', color: 'White', price: 80 },
];

export const bouquets: Bouquet[] = [
  { 
    bouquet_id: 1, 
    bouquet_name: 'Romantic Rose Bouquet', 
    flower_id: 1, 
    bouquet_price: 600,
    image: 'https://images.unsplash.com/photo-1548094967-e25a127d1f6d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWQlMjByb3NlcyUyMGJvdXF1ZXR8ZW58MXx8fHwxNzczMTY0MDgzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  { 
    bouquet_id: 2, 
    bouquet_name: 'Spring Tulip Bouquet', 
    flower_id: 2, 
    bouquet_price: 500,
    image: 'https://images.unsplash.com/photo-1681126501693-73c42374ae29?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaW5rJTIwdHVsaXBzJTIwYm91cXVldHxlbnwxfHx8fDE3NzMyNDM0NDJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  { 
    bouquet_id: 3, 
    bouquet_name: 'Sunny Sunflower Bouquet', 
    flower_id: 3, 
    bouquet_price: 450,
    image: 'https://images.unsplash.com/photo-1630787863782-194cfee87c79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5ZWxsb3clMjBzdW5mbG93ZXIlMjBib3VxdWV0fGVufDF8fHx8MTc3MzI0MzQ0M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  { 
    bouquet_id: 4, 
    bouquet_name: 'Elegant Lily Bouquet', 
    flower_id: 4, 
    bouquet_price: 550,
    image: 'https://images.unsplash.com/photo-1749748757099-13957c024ad1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMGxpbHklMjBmbG93ZXJzfGVufDF8fHx8MTc3MzI0MzQ0M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  { 
    bouquet_id: 5, 
    bouquet_name: 'Royal Orchid Bouquet', 
    flower_id: 5, 
    bouquet_price: 700,
    image: 'https://images.unsplash.com/photo-1671561555251-ab5ae7deab7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwdXJwbGUlMjBvcmNoaWQlMjBmbG93ZXJzfGVufDF8fHx8MTc3MzI0MzQ0M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  { 
    bouquet_id: 6, 
    bouquet_name: 'Classic Daisy Bouquet', 
    flower_id: 6, 
    bouquet_price: 400,
    image: 'https://images.unsplash.com/photo-1678205904935-98052f5a27be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMGRhaXN5JTIwZmxvd2Vyc3xlbnwxfHx8fDE3NzMyNDM0NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
];

export const inventory: Inventory[] = [
  { inventory_id: 1, flower_id: 1, stock_quantity: 100 },
  { inventory_id: 2, flower_id: 2, stock_quantity: 80 },
  { inventory_id: 3, flower_id: 3, stock_quantity: 60 },
  { inventory_id: 4, flower_id: 4, stock_quantity: 70 },
  { inventory_id: 5, flower_id: 5, stock_quantity: 50 },
  { inventory_id: 6, flower_id: 6, stock_quantity: 90 },
];

export const discounts: Discount[] = [
  { discount_id: 1, promo_code: 'FLOWER10', description: '10% Bouquet Discount', discount_percent: 10, start_date: '2026-03-01', end_date: '2026-03-31' },
  { discount_id: 2, promo_code: 'WELCOME5', description: '5% New Customer Discount', discount_percent: 5, start_date: '2026-01-01', end_date: '2026-12-31' },
  { discount_id: 3, promo_code: 'LOVE15', description: 'Valentines Promo', discount_percent: 15, start_date: '2026-02-10', end_date: '2026-02-15' },
];

export const orders: Order[] = [
  { order_id: 1, customer_id: 1, order_date: '2026-03-01', total_amount: 600 },
  { order_id: 2, customer_id: 2, order_date: '2026-03-02', total_amount: 450 },
  { order_id: 3, customer_id: 3, order_date: '2026-03-03', total_amount: 500 },
  { order_id: 4, customer_id: 4, order_date: '2026-03-04', total_amount: 550 },
  { order_id: 5, customer_id: 5, order_date: '2026-03-05', total_amount: 700 },
];

export const orderItems: OrderItem[] = [
  { order_item_id: 1, order_id: 1, bouquet_id: 1, quantity: 1, price: 600 },
  { order_item_id: 2, order_id: 2, bouquet_id: 3, quantity: 1, price: 450 },
  { order_item_id: 3, order_id: 3, bouquet_id: 2, quantity: 1, price: 500 },
  { order_item_id: 4, order_id: 4, bouquet_id: 4, quantity: 1, price: 550 },
  { order_item_id: 5, order_id: 5, bouquet_id: 5, quantity: 1, price: 700 },
];

export const payments: Payment[] = [
  { payment_id: 1, order_id: 1, payment_method: 'GCash', payment_date: '2026-03-01', amount: 600, payment_status: 'Paid' },
  { payment_id: 2, order_id: 2, payment_method: 'Cash on Delivery', payment_date: '2026-03-02', amount: 450, payment_status: 'Pending' },
  { payment_id: 3, order_id: 3, payment_method: 'GCash', payment_date: '2026-03-03', amount: 500, payment_status: 'Paid' },
  { payment_id: 4, order_id: 4, payment_method: 'Debit Card', payment_date: '2026-03-04', amount: 550, payment_status: 'Paid' },
  { payment_id: 5, order_id: 5, payment_method: 'GCash', payment_date: '2026-03-05', amount: 700, payment_status: 'Paid' },
];

export const deliveries: Delivery[] = [
  { delivery_id: 1, order_id: 1, delivery_address: 'Davao City', delivery_date: '2026-03-02', delivery_status: 'Delivered' },
  { delivery_id: 2, order_id: 2, delivery_address: 'Panabo City', delivery_date: '2026-03-03', delivery_status: 'Out for Delivery' },
  { delivery_id: 3, order_id: 3, delivery_address: 'Tagum City', delivery_date: '2026-03-04', delivery_status: 'Processing' },
  { delivery_id: 4, order_id: 4, delivery_address: 'Digos City', delivery_date: '2026-03-05', delivery_status: 'Delivered' },
  { delivery_id: 5, order_id: 5, delivery_address: 'Davao City', delivery_date: '2026-03-06', delivery_status: 'Processing' },
];

export const orderStatuses: OrderStatus[] = [
  { status_id: 1, order_id: 1, status: 'Completed' },
  { status_id: 2, order_id: 2, status: 'Shipping' },
  { status_id: 3, order_id: 3, status: 'Processing' },
  { status_id: 4, order_id: 4, status: 'Completed' },
  { status_id: 5, order_id: 5, status: 'Processing' },
];

export const deliveryStaff: DeliveryStaff[] = [
  { delivery_staff_id: 1, username: 'rider1', password: 'rider123', full_name: 'Carlos Mendoza', phone: '09123450001' },
  { delivery_staff_id: 2, username: 'rider2', password: 'rider123', full_name: 'Miguel Lopez', phone: '09123450002' },
  { delivery_staff_id: 3, username: 'rider3', password: 'rider123', full_name: 'Juan Dela Cruz', phone: '09123450003' },
];

export const deliveryLogs: DeliveryLog[] = [
  { log_id: 1, delivery_id: 1, delivery_staff_id: 1, status_update: 'Picked up order', notes: 'Bouquet picked up from shop' },
  { log_id: 2, delivery_id: 1, delivery_staff_id: 1, status_update: 'Delivered', notes: 'Customer received bouquet' },
  { log_id: 3, delivery_id: 2, delivery_staff_id: 2, status_update: 'Out for delivery', notes: 'Heading to customer address' },
  { log_id: 4, delivery_id: 3, delivery_staff_id: 3, status_update: 'Preparing delivery', notes: 'Waiting for pickup' },
];

export const notifications: Notification[] = [
  { notification_id: 1, user_id: 1, message: 'Your order has been shipped!', notification_date: '2026-03-11T10:00:00', is_read: false },
  { notification_id: 2, user_id: 2, message: 'New promo code available: BLOOM20', notification_date: '2026-03-11T11:00:00', is_read: false },
  { notification_id: 3, user_id: 3, message: 'Password changed successfully.', notification_date: '2026-03-11T12:00:00', is_read: true },
  { notification_id: 4, user_id: 1, message: 'Your bouquet is out for delivery.', notification_date: '2026-03-11T13:00:00', is_read: false },
  { notification_id: 5, user_id: 4, message: 'Your account has been updated.', notification_date: '2026-03-11T14:00:00', is_read: true },
];

export const paymentReceipts: PaymentReceipt[] = [
  { receipt_id: 1, payment_id: 1, receipt_number: 'RCPT-1001', issued_date: '2026-03-01T10:00:00', receipt_file_url: 'https://yourstore.com/receipts/RCPT-1001.pdf' },
  { receipt_id: 2, payment_id: 2, receipt_number: 'RCPT-1002', issued_date: '2026-03-02T10:00:00', receipt_file_url: 'https://yourstore.com/receipts/RCPT-1002.pdf' },
  { receipt_id: 3, payment_id: 3, receipt_number: 'RCPT-1003', issued_date: '2026-03-03T10:00:00', receipt_file_url: 'https://yourstore.com/receipts/RCPT-1003.pdf' },
  { receipt_id: 4, payment_id: 4, receipt_number: 'RCPT-1004', issued_date: '2026-03-04T10:00:00', receipt_file_url: 'https://yourstore.com/receipts/RCPT-1004.pdf' },
  { receipt_id: 5, payment_id: 5, receipt_number: 'RCPT-1005', issued_date: '2026-03-05T10:00:00', receipt_file_url: 'https://yourstore.com/receipts/RCPT-1005.pdf' },
];

export const flowerInventoryExpired: FlowerInventoryExpired[] = [
  { expired_id: 1, flower_id: 1, quantity: 10, expired_date: '2026-03-10', notes: 'Wilted petals' },
  { expired_id: 2, flower_id: 2, quantity: 5, expired_date: '2026-03-10', notes: 'Dried out' },
  { expired_id: 3, flower_id: 3, quantity: 12, expired_date: '2026-03-10', notes: 'Damaged during storage' },
  { expired_id: 4, flower_id: 4, quantity: 8, expired_date: '2026-03-10', notes: 'Mold detected' },
  { expired_id: 5, flower_id: 5, quantity: 3, expired_date: '2026-03-10', notes: 'Old stock disposed' },
];

export const suppliers: Supplier[] = [
  { supplier_id: 1, supplier_name: 'FloraSource Inc.', contact_person: 'Maria Santos', phone: '09171234567', email: 'maria@florasource.com', address: 'Quezon City, Philippines' },
  { supplier_id: 2, supplier_name: 'BloomHarvest Co.', contact_person: 'John Reyes', phone: '09281234567', email: 'john@bloomharvest.com', address: 'Pasig City, Philippines' },
  { supplier_id: 3, supplier_name: 'PetalWorks Supply', contact_person: 'Ana Dizon', phone: '09391234567', email: 'ana@petalworks.com', address: 'Makati, Philippines' },
  { supplier_id: 4, supplier_name: 'FreshBlooms Distributor', contact_person: 'Carlos Lim', phone: '09451234567', email: 'carlos@freshblooms.com', address: 'Taguig City, Philippines' },
  { supplier_id: 5, supplier_name: 'NaturePetals Trading', contact_person: 'Liza Cruz', phone: '09561234567', email: 'liza@naturepetals.com', address: 'Manila, Philippines' },
];

export const reviews: Review[] = [
  { review_id: 1, customer_id: 1, bouquet_id: 1, rating: 5, review_text: 'Beautiful bouquet! Delivered fresh and on time.', review_date: '2026-03-01T15:00:00' },
  { review_id: 2, customer_id: 2, bouquet_id: 3, rating: 4, review_text: 'Very nice but delivery was slightly delayed.', review_date: '2026-03-02T16:00:00' },
  { review_id: 3, customer_id: 3, bouquet_id: 2, rating: 5, review_text: 'Amazing arrangement, my wife loved it!', review_date: '2026-03-03T17:00:00' },
  { review_id: 4, customer_id: 4, bouquet_id: 5, rating: 3, review_text: 'Good quality but expected more variety.', review_date: '2026-03-04T18:00:00' },
  { review_id: 5, customer_id: 5, bouquet_id: 4, rating: 5, review_text: 'Perfect for the occasion. Highly recommended!', review_date: '2026-03-05T19:00:00' },
];