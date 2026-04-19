import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Home,
  List,
  LogOut,
  MapPin,
  Navigation,
  Package,
  Phone,
  Truck,
  User,
  X,
} from 'lucide-react';
import { RosePetalBackground } from '../../components/RosePetalBackground';
import { DeliveryMap } from '../../components/delivery/DeliveryMap';
import {
  customers as mockCustomers,
  deliveries as mockDeliveries,
  deliveryLogs as mockDeliveryLogs,
  deliveryStaff as mockDeliveryStaff,
  orders as mockOrders,
  type Customer,
  type Delivery,
  type DeliveryLog,
  type DeliveryStaff,
  type Order,
} from '../../data/mockData';
import { supabase } from '../../../lib/supabase';

interface Coordinate {
  lat: number;
  lng: number;
}

interface DeliveryWithDetails extends Delivery {
  assigned_delivery_staff_id: number;
  coordinates: Coordinate;
  customer: Customer;
  order: Order;
}

const LOCAL_DELIVERY_LOGS_KEY = 'delivery-dashboard-local-logs';
const DEFAULT_MAP_CENTER: Coordinate = { lat: 7.0731, lng: 125.6128 };

const CITY_COORDINATES: Record<string, Coordinate> = {
  'davao city': { lat: 7.1907, lng: 125.4553 },
  'digos city': { lat: 6.7494, lng: 125.3572 },
  'panabo city': { lat: 7.3081, lng: 125.6847 },
  'tagum city': { lat: 7.4478, lng: 125.8078 },
};

function normalizeAddressKey(address: string) {
  return address.trim().toLowerCase();
}

function getCoordinatesForAddress(address: string) {
  return CITY_COORDINATES[normalizeAddressKey(address)] ?? DEFAULT_MAP_CENTER;
}

function toNumber(value: unknown) {
  const nextValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(nextValue) ? nextValue : 0;
}

function toRequiredString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function toOptionalString(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}

function normalizeCustomer(row: Record<string, unknown>): Customer {
  return {
    address: toRequiredString(row.address),
    created_at: toOptionalString(row.created_at),
    customer_id: toNumber(row.customer_id),
    customer_name: toRequiredString(row.customer_name),
    email: toRequiredString(row.email),
    phone: toRequiredString(row.phone),
    updated_at: toOptionalString(row.updated_at),
    user_id: toNumber(row.user_id),
  };
}

function normalizeDelivery(row: Record<string, unknown>): Delivery {
  return {
    created_at: toOptionalString(row.created_at),
    delivery_address: toRequiredString(row.delivery_address),
    delivery_date: toRequiredString(row.delivery_date),
    delivery_id: toNumber(row.delivery_id),
    delivery_status: toRequiredString(row.delivery_status),
    order_id: toNumber(row.order_id),
    updated_at: toOptionalString(row.updated_at),
  };
}

function normalizeDeliveryLog(row: Record<string, unknown>): DeliveryLog {
  return {
    created_at: toOptionalString(row.created_at),
    delivery_id: toNumber(row.delivery_id),
    delivery_staff_id: toNumber(row.delivery_staff_id),
    log_id: toNumber(row.log_id),
    notes: toRequiredString(row.notes),
    status_update: toRequiredString(row.status_update),
    updated_at: toOptionalString(row.updated_at),
  };
}

function normalizeDeliveryStaff(row: Record<string, unknown>): DeliveryStaff {
  return {
    created_at: toOptionalString(row.created_at),
    delivery_staff_id: toNumber(row.delivery_staff_id),
    full_name: toRequiredString(row.full_name),
    password: toRequiredString(row.password),
    phone: toRequiredString(row.phone),
    updated_at: toOptionalString(row.updated_at),
    username: toRequiredString(row.username),
  };
}

function normalizeOrder(row: Record<string, unknown>): Order {
  return {
    created_at: toOptionalString(row.created_at),
    customer_id: toNumber(row.customer_id),
    order_date: toRequiredString(row.order_date),
    order_id: toNumber(row.order_id),
    total_amount: toNumber(row.total_amount),
    updated_at: toOptionalString(row.updated_at),
  };
}

function getLogSortValue(log: DeliveryLog) {
  const timestamp = log.created_at ? Date.parse(log.created_at) : Number.NaN;
  return Number.isFinite(timestamp) ? timestamp : log.log_id;
}

function sortLogsDescending(logs: DeliveryLog[]) {
  return [...logs].sort((left, right) => getLogSortValue(right) - getLogSortValue(left));
}

function readLocalDeliveryLogs() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = localStorage.getItem(LOCAL_DELIVERY_LOGS_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as DeliveryLog[]) : [];
  } catch {
    return [];
  }
}

function writeLocalDeliveryLogs(logs: DeliveryLog[]) {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(LOCAL_DELIVERY_LOGS_KEY, JSON.stringify(logs));
}

function buildLatestLogByDelivery(logs: DeliveryLog[]) {
  const latestLogByDelivery = new Map<number, DeliveryLog>();

  for (const log of [...logs].sort((left, right) => getLogSortValue(left) - getLogSortValue(right))) {
    latestLogByDelivery.set(log.delivery_id, log);
  }

  return latestLogByDelivery;
}

function buildAssignedDeliveries(params: {
  currentRiderId: number;
  customers: Customer[];
  deliveries: Delivery[];
  logs: DeliveryLog[];
  orders: Order[];
  staffList: DeliveryStaff[];
}) {
  const { currentRiderId, customers, deliveries, logs, orders, staffList } = params;
  const latestLogByDelivery = buildLatestLogByDelivery(logs);
  const sortedStaffIds = staffList
    .map((staff) => staff.delivery_staff_id)
    .sort((left, right) => left - right);

  return deliveries.flatMap((delivery) => {
    const order = orders.find((candidate) => candidate.order_id === delivery.order_id);
    const customer = order
      ? customers.find((candidate) => candidate.customer_id === order.customer_id)
      : undefined;

    if (!order || !customer) {
      return [];
    }

    const assignedDeliveryStaffId =
      latestLogByDelivery.get(delivery.delivery_id)?.delivery_staff_id ??
      sortedStaffIds[(delivery.delivery_id - 1) % Math.max(sortedStaffIds.length, 1)] ??
      currentRiderId;

    if (assignedDeliveryStaffId !== currentRiderId) {
      return [];
    }

    return [
      {
        ...delivery,
        assigned_delivery_staff_id: assignedDeliveryStaffId,
        coordinates: getCoordinatesForAddress(delivery.delivery_address),
        customer,
        order,
      },
    ];
  });
}

function buildDirectionsUrl(destination: Coordinate, riderLocation: Coordinate | null) {
  const params = new URLSearchParams({
    api: '1',
    destination: `${destination.lat},${destination.lng}`,
  });

  if (riderLocation) {
    params.set('origin', `${riderLocation.lat},${riderLocation.lng}`);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function DeliveryDashboard() {
  return null;
}
