import { useState, useEffect } from 'react';
import { getCurrentCurrency, setCurrency, formatPrice, CurrencyCode, CURRENCIES, updateCdfRate } from '@/lib/currency';
import { adminAPI } from '@/lib/api';

type TauxResponse = {
  success: boolean;
  data?: { taux?: number | string };
};

let cachedRate = 2800;
let cachedAt = 0;
let rateRequest: Promise<number> | null = null;
const RATE_CACHE_MS = 5 * 60 * 1000;

async function loadSharedRate(): Promise<number> {
  if (Date.now() - cachedAt < RATE_CACHE_MS) return cachedRate;
  if (rateRequest) return rateRequest;

  rateRequest = adminAPI.tauxChange.getActif()
    .then((response) => {
      const data = response as TauxResponse;
      const rate = Number(data.data?.taux) || 2800;
      cachedRate = rate;
      cachedAt = Date.now();
      updateCdfRate(rate);
      return rate;
    })
    .catch(() => {
      cachedAt = Date.now();
      updateCdfRate(cachedRate);
      return cachedRate;
    })
    .finally(() => {
      rateRequest = null;
    });

  return rateRequest;
}

export function useCurrency() {
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [tauxChange, setTauxChange] = useState<number>(2800);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrencyState(getCurrentCurrency());
    
    loadSharedRate().then(setTauxChange).finally(() => setLoading(false));

    const handleCurrencyChange = (e: CustomEvent) => {
      setCurrencyState(e.detail);
    };

    window.addEventListener('currencyChanged', handleCurrencyChange as EventListener);
    return () => window.removeEventListener('currencyChanged', handleCurrencyChange as EventListener);
  }, []);

  const changeCurrency = (newCurrency: CurrencyCode) => {
    setCurrency(newCurrency);
    setCurrencyState(newCurrency);
  };

  return {
    currency,
    tauxChange,
    changeCurrency,
    formatPrice: (price: number) => formatPrice(price, currency),
    symbol: CURRENCIES[currency].symbol,
    currencies: CURRENCIES,
    loading,
  };
}
