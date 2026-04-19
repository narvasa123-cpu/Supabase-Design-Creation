import { useEffect, useState } from 'react';
import type { Bouquet, Discount, Flower, Review } from './mockData';
import {
  bouquets as mockBouquets,
  discounts as mockDiscounts,
  flowers as mockFlowers,
  reviews as mockReviews,
} from './mockData';
import { supabase } from '../../lib/supabase';

type CatalogSource = 'supabase' | 'mock';

interface CatalogState {
  bouquets: Bouquet[];
  discounts: Discount[];
  error: string | null;
  flowers: Flower[];
  isLoading: boolean;
  reviews: Review[];
  source: CatalogSource;
}

const initialState: CatalogState = {
  bouquets: [],
  discounts: [],
  error: null,
  flowers: [],
  isLoading: true,
  reviews: [],
  source: 'mock',
};

function toNumber(value: unknown) {
  const nextValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(nextValue) ? nextValue : 0;
}

function toOptionalString(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}

function toRequiredString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function normalizeBouquet(row: Record<string, unknown>): Bouquet {
  return {
    bouquet_id: toNumber(row.bouquet_id),
    bouquet_name: toRequiredString(row.bouquet_name),
    bouquet_price: toNumber(row.bouquet_price),
    created_at: toOptionalString(row.created_at),
    flower_id: toNumber(row.flower_id),
    image: toOptionalString(row.image),
    updated_at: toOptionalString(row.updated_at),
  };
}

function normalizeDiscount(row: Record<string, unknown>): Discount {
  return {
    created_at: toOptionalString(row.created_at),
    description: toRequiredString(row.description),
    discount_id: toNumber(row.discount_id),
    discount_percent: toNumber(row.discount_percent),
    end_date: toRequiredString(row.end_date),
    promo_code: toRequiredString(row.promo_code),
    start_date: toRequiredString(row.start_date),
    updated_at: toOptionalString(row.updated_at),
  };
}

function normalizeFlower(row: Record<string, unknown>): Flower {
  return {
    color: toRequiredString(row.color),
    created_at: toOptionalString(row.created_at),
    flower_id: toNumber(row.flower_id),
    flower_name: toRequiredString(row.flower_name),
    price: toNumber(row.price),
    updated_at: toOptionalString(row.updated_at),
  };
}

function normalizeReview(row: Record<string, unknown>): Review {
  return {
    bouquet_id: toNumber(row.bouquet_id),
    created_at: toOptionalString(row.created_at),
    customer_id: toNumber(row.customer_id),
    rating: toNumber(row.rating),
    review_date: toRequiredString(row.review_date),
    review_id: toNumber(row.review_id),
    review_text: toRequiredString(row.review_text),
    updated_at: toOptionalString(row.updated_at),
  };
}

function getFallbackState(error: string | null): CatalogState {
  return {
    bouquets: mockBouquets,
    discounts: mockDiscounts,
    error,
    flowers: mockFlowers,
    isLoading: false,
    reviews: mockReviews,
    source: 'mock',
  };
}

export function useCatalogData() {
  const [state, setState] = useState<CatalogState>(initialState);

  useEffect(() => {
    let isActive = true;

    if (!supabase) {
      setState(getFallbackState('Supabase is not configured.'));
      return () => {
        isActive = false;
      };
    }

    async function loadCatalog() {
      const [bouquetsResult, discountsResult, flowersResult, reviewsResult] = await Promise.all([
        supabase.from('bouquets').select('*').order('bouquet_id', { ascending: true }),
        supabase.from('discounts').select('*').order('discount_id', { ascending: true }),
        supabase.from('flowers').select('*').order('flower_id', { ascending: true }),
        supabase.from('reviews').select('*').order('review_id', { ascending: true }),
      ]);

      const firstError =
        bouquetsResult.error ||
        discountsResult.error ||
        flowersResult.error ||
        reviewsResult.error;

      if (!isActive) {
        return;
      }

      if (firstError) {
        setState(getFallbackState(firstError.message));
        return;
      }

      setState({
        bouquets: (bouquetsResult.data ?? []).map((row) => normalizeBouquet(row as Record<string, unknown>)),
        discounts: (discountsResult.data ?? []).map((row) => normalizeDiscount(row as Record<string, unknown>)),
        error: null,
        flowers: (flowersResult.data ?? []).map((row) => normalizeFlower(row as Record<string, unknown>)),
        isLoading: false,
        reviews: (reviewsResult.data ?? []).map((row) => normalizeReview(row as Record<string, unknown>)),
        source: 'supabase',
      });
    }

    void loadCatalog();

    return () => {
      isActive = false;
    };
  }, []);

  return state;
}
