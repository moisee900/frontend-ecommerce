// services/productService.ts
import api from '@/lib/api'; // 🔥 CHANGEMENT ICI : on importe depuis api.ts
import { productsAPI } from '@/lib/api';
import type { Product } from '@/types';

export const productService = {
  getAll: async (): Promise<Product[]> => {
    try {
      const response: any = await productsAPI.getAll();
      const data = response.data?.data || response.data || [];
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Erreur API products:", error);
      return []; // 🔥 Sécurité : retourne un tableau vide si le backend est éteint
    }
  },

  getBySlug: async (slug: string): Promise<Product> => {
    const response: any = await productsAPI.getBySlug(slug);
    return response.data || response;
  },
};
