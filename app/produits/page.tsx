// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Package, Star, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { productsAPI } from '@/lib/api';
import { useCurrency } from '@/hooks/useCurrency';

interface Product {
  id: number;
  nom: string;
  slug: string;
  prix: number | string;
  prix_remise?: number | string | null;
  image_principale?: string;
  note_moyenne?: number | string;
  nombre_avis?: number;
  categorie?: { nom: string };
  marque?: { nom: string };
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState<number | null>(null);
  const [listError, setListError] = useState('');
  const { formatPrice } = useCurrency();
  const productsPerPage = 12;

  useEffect(() => {
    productsAPI.getAll({ page: 1 })
      .then((response: any) => {
        if (!response.success) throw new Error(response.message || 'Impossible de charger les produits.');

        const data = response.data?.data || response.data || [];
        const pageProducts = Array.isArray(data) ? data : [];
        const pagination = response.pagination || response.data?.pagination;

        setProducts(pageProducts);
        setLastPage(Math.max(1, Number(pagination?.last_page) || 1));
        setTotalProducts(Number.isFinite(Number(pagination?.total)) ? Number(pagination.total) : pageProducts.length);
      })
      .catch((error) => {
        console.error(error);
        setProducts([]);
        setListError('Impossible de charger les produits pour le moment.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLoadMore = async () => {
    if (loadingMore || currentPage >= lastPage) return;

    const nextPage = currentPage + 1;
    setLoadingMore(true);
    setListError('');

    try {
      const response: any = await productsAPI.getAll({ page: nextPage });
      if (!response.success) throw new Error(response.message || 'Impossible de charger plus de produits.');

      const data = response.data?.data || response.data || [];
      const nextProducts = Array.isArray(data) ? data : [];
      const pagination = response.pagination || response.data?.pagination;

      setProducts((currentProducts) => {
        const knownIds = new Set(currentProducts.map((product) => product.id));
        return [...currentProducts, ...nextProducts.filter((product) => !knownIds.has(product.id))];
      });
      setCurrentPage(nextPage);
      setLastPage(
        Math.max(
          nextPage,
          Number(pagination?.last_page) || (nextProducts.length === productsPerPage ? nextPage + 1 : nextPage)
        )
      );
      if (Number.isFinite(Number(pagination?.total))) setTotalProducts(Number(pagination.total));
    } catch (error) {
      console.error(error);
      setListError('Impossible de charger plus de produits. Réessaie.');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleShowLess = () => {
    setProducts((currentProducts) => currentProducts.slice(0, productsPerPage));
    setCurrentPage(1);
    setListError('');
  };

  const toNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Tous les produits</h1>
        <p className="text-gray-600 mt-1">{totalProducts ?? products.length} produit(s) disponible(s)</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Aucun produit disponible</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {products.map((product, index) => {
            const prix = toNumber(product.prix);
            const prixRemise = product.prix_remise ? toNumber(product.prix_remise) : null;
            const hasRemise = prixRemise !== null && prixRemise > 0 && prixRemise < prix;
            const pourcentageReduction = hasRemise ? Math.round(((prix - prixRemise) / prix) * 100) : 0;
            const noteMoyenne = toNumber(product.note_moyenne);

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group"
              >
                <Link href={`/produits/${product.slug}`}>
                  <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-gray-100 hover:border-indigo-200 h-full flex flex-col">
                    <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
                      <OptimizedImage
                        src={product.image_principale}
                        alt={product.nom}
                        fill
                        fallback="/placeholder.png"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {hasRemise && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md">
                          -{pourcentageReduction}%
                        </div>
                      )}
                    </div>
                    <div className="p-3 sm:p-4 flex flex-col flex-1">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors text-sm sm:text-base">
                        {product.nom}
                      </h3>
                      {product.categorie && (
                        <p className="text-xs text-gray-500 mb-2">{product.categorie.nom}</p>
                      )}
                      <div className="flex items-center gap-2 mb-2 mt-auto">
                        {hasRemise ? (
                          <>
                            <span className="text-base sm:text-lg lg:text-xl font-bold text-indigo-600">
                              {formatPrice(prixRemise)}
                            </span>
                            <span className="text-xs sm:text-sm text-gray-400 line-through">
                              {formatPrice(prix)}
                            </span>
                          </>
                        ) : (
                          <span className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
                            {formatPrice(prix)}
                          </span>
                        )}
                      </div>
                      {noteMoyenne > 0 && (
                        <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600">
                          <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 fill-yellow-400" />
                          <span>{noteMoyenne.toFixed(1)}</span>
                          <span className="text-gray-400">({product.nombre_avis || 0})</span>
                        </div>
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      {(currentPage < lastPage || currentPage > 1) && (
        <div className="flex flex-col items-center gap-3 pt-4">
          {listError && <p role="alert" className="text-sm text-red-600">{listError}</p>}
          <div className="flex flex-wrap justify-center gap-3">
            {currentPage < lastPage && (
              <Button onClick={handleLoadMore} disabled={loadingMore} className="gap-2">
                {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronDown className="h-4 w-4" />}
                {loadingMore ? 'Chargement...' : 'Voir plus'}
              </Button>
            )}
            {currentPage > 1 && (
              <Button variant="outline" onClick={handleShowLess} className="gap-2">
                <ChevronUp className="h-4 w-4" />
                Voir moins
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
