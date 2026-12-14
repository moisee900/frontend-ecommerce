'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Package, ArrowRight, Star, Truck, Shield, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { productsAPI } from '@/lib/api';
import { useCurrency } from '@/hooks/useCurrency';
import Loader from '@/components/ui/Loader';

interface Product {
  id: number;
  nom: string;
  slug: string;
  prix: number | string;
  prix_remise?: number | string | null;
  image_principale?: string;
  note_moyenne?: number | string;
  nombre_avis?: number;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [lastProductPage, setLastProductPage] = useState(1);
  const [loadingMoreProducts, setLoadingMoreProducts] = useState(false);
  const [productLoadError, setProductLoadError] = useState('');
  const { formatPrice } = useCurrency();

  useEffect(() => {
    productsAPI.getAll({ page: 1, per_page: 50 })
      .then((response: any) => {
        if (response.success) {
          const data = response.data?.data || response.data || [];
          setProducts(Array.isArray(data) ? data : []);
          const pagination = response.pagination || response.data?.pagination;
          setLastProductPage(Math.max(1, Number(pagination?.last_page) || 1));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleAllProducts = async () => {
    if (showAllProducts) {
      setShowAllProducts(false);
      setProductLoadError('');
      return;
    }

    if (loadingMoreProducts) return;

    setLoadingMoreProducts(true);
    setProductLoadError('');

    try {
      const pages = await Promise.all(
        Array.from({ length: Math.max(0, lastProductPage - 1) }, (_, index) =>
          productsAPI.getAll({ page: index + 2, per_page: 50 })
        )
      );

      const remainingProducts = pages.flatMap((response: any) => {
        if (!response.success) throw new Error(response.message || 'Impossible de charger les produits.');
        const data = response.data?.data || response.data || [];
        return Array.isArray(data) ? data : [];
      });

      setProducts((currentProducts) => {
        const knownIds = new Set(currentProducts.map((product) => product.id));
        return [...currentProducts, ...remainingProducts.filter((product) => !knownIds.has(product.id))];
      });
      setShowAllProducts(true);
    } catch (error) {
      console.error(error);
      setProductLoadError('Impossible de charger toute la liste pour le moment.');
    } finally {
      setLoadingMoreProducts(false);
    }
  };

  const toNumber = (value: any): number => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };

  return (
    <div className="space-y-12 sm:space-y-16 lg:space-y-20">
      {/* HERO SECTION */}
      <section className="relative min-h-[64vh] flex items-center justify-center overflow-hidden rounded-[2rem] bg-neutral-950 shadow-2xl">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.14),transparent_35%),radial-gradient(circle_at_80%_15%,rgba(255,255,255,0.16),transparent_28%)]"></div>
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/20"></div>
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full border border-white/10"></div>
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-6">
              <ShoppingBag className="w-4 h-4" />
              <span className="text-sm font-medium">Sélection ShopPro</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
              Une sélection pensée
              <br />
              <span className="text-stone-300">pour votre quotidien</span>
            </h1>
            
            <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
              Découvrez une sélection de produits premium, avec paiement sécurisé en USD et CDF.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/produits">
                <Button size="lg" className="w-full sm:w-auto bg-white text-neutral-950 hover:bg-stone-200 shadow-xl text-base sm:text-lg px-8 py-6 font-bold">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Voir la boutique
                </Button>
              </Link>
              <Link href="/categories">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-white text-white hover:bg-white/10 text-base sm:text-lg px-8 py-6 font-bold">
                  Explorer
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { icon: Truck, title: 'Livraison rapide', desc: 'Gratuite dès 100$', color: 'bg-neutral-950' },
          { icon: Shield, title: 'Paiement sécurisé', desc: '100% protégé', color: 'bg-neutral-700' },
          { icon: Headphones, title: 'Support 24/7', desc: 'À votre écoute', color: 'bg-neutral-500' },
          { icon: Star, title: 'Qualité premium', desc: 'Produits sélectionnés', color: 'bg-neutral-300' },
        ].map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="p-6 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all hover:-translate-y-1">
              <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-4`}>
                <feature.icon className={`w-7 h-7 ${idx === 3 ? 'text-neutral-950' : 'text-white'}`} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">{feature.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{feature.desc}</p>
            </Card>
          </motion.div>
        ))}
      </section>

      {/* PRODUITS */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-3">
            Produits en vedette
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg">
            Nos meilleures offres du moment
          </p>
        </div>

        {loading ? (
          <Loader size="lg" text="Chargement des produits..." />
        ) : products.length === 0 ? (
          <Card className="p-12 text-center bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg mb-6">Aucun produit disponible</p>
            <Link href="/admin/produits">
              <Button>Ajouter des produits</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {products.slice(0, showAllProducts ? products.length : 8).map((product, index) => {
              const prix = toNumber(product.prix);
              const prixRemise = product.prix_remise ? toNumber(product.prix_remise) : null;
              const hasRemise = prixRemise !== null && prixRemise > 0 && prixRemise < prix;
              const pourcentageReduction = hasRemise ? Math.round(((prix - prixRemise) / prix) * 100) : 0;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/produits/${product.slug}`}>
                    <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:-translate-y-2 h-full flex flex-col group">
                      <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 relative overflow-hidden">
                        <OptimizedImage
                          src={product.image_principale}
                          alt={product.nom}
                          fill
                          fallback="/placeholder.png"
                          className="w-full h-full group-hover:scale-110 transition-transform duration-500"
                        />
                        {hasRemise && (
                          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-neutral-950 text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-bold shadow-lg">
                            -{pourcentageReduction}%
                          </div>
                        )}
                      </div>
                      <div className="p-3 sm:p-4 flex flex-col flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-sm sm:text-base">
                          {product.nom}
                        </h3>
                        <div className="flex items-center gap-2 mt-auto">
                          {hasRemise ? (
                            <>
                              <span className="text-base sm:text-lg font-bold text-indigo-600 dark:text-indigo-400">
                                {formatPrice(prixRemise)}
                              </span>
                              <span className="text-xs text-gray-400 line-through">
                                {formatPrice(prix)}
                              </span>
                            </>
                          ) : (
                            <span className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">
                              {formatPrice(prix)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        {(products.length > 8 || lastProductPage > 1) && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
            <Button size="lg" onClick={toggleAllProducts} disabled={loadingMoreProducts} className="text-base sm:text-lg px-8 py-6">
              {loadingMoreProducts ? 'Chargement...' : showAllProducts ? 'Voir moins' : 'Voir plus'}
            </Button>
            <Link href="/produits">
              <Button size="lg" variant="outline" className="border-2 border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 group text-base sm:text-lg px-8 py-6">
                Toute la liste des produits
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        )}
        {productLoadError && <p role="alert" className="mt-3 text-center text-sm text-red-600">{productLoadError}</p>}
      </section>
    </div>
  );
}
