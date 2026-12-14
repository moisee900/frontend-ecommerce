'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { maishapayAPI } from '@/lib/api';

export default function PaiementRetourPage() {
  const params = useParams();
  const router = useRouter();
  const numero = params.numero as string;

  useEffect(() => {
    let attempts = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const verifierPaiement = async () => {
      if (cancelled) return;

      attempts += 1;
      try {
        const response = await maishapayAPI.verifier(numero);

        if (response.success && response.data.statut === 'paye') {
          timeoutId = setTimeout(() => router.replace(`/paiement/succes/${numero}`), 1200);
          return;
        }

        if (response.success && response.data.statut === 'echoue') {
          timeoutId = setTimeout(() => router.replace(`/paiement/echec/${numero}`), 1200);
          return;
        }

        if (attempts < 20) {
          timeoutId = setTimeout(verifierPaiement, 3000);
        } else {
          timeoutId = setTimeout(() => router.replace(`/paiement/echec/${numero}?raison=delai`), 1200);
        }
      } catch (error) {
        if (attempts < 5) {
          timeoutId = setTimeout(verifierPaiement, 3000);
        } else {
          timeoutId = setTimeout(() => router.replace(`/paiement/echec/${numero}?raison=connexion`), 1200);
        }
      }
    };

    verifierPaiement();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [numero, router]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-16 h-16 animate-spin text-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Vérification du paiement…
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Commande #{numero}
        </p>
        <p className="text-sm text-gray-500 mt-4">
          Veuillez patienter pendant que nous confirmons votre paiement.
        </p>
      </div>
    </div>
  );
}
