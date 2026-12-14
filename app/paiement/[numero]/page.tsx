'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Smartphone, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { maishapayAPI, ordersAPI } from '@/lib/api';
import { useCurrency } from '@/hooks/useCurrency';

export default function PaiementPage() {
  const params = useParams();
  const router = useRouter();
  const { formatPrice } = useCurrency();
  const numero = params.numero as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<{ numero_commande: string; total_final: number; montant_paye?: number; montant_restant?: number } | null>(null);
  const [provider, setProvider] = useState('ORANGE');
  const [walletID, setWalletID] = useState('+243');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    ordersAPI.getByNumero(numero)
      .then((response) => {
        if (active && response.success) setOrder(response.data);
        else if (active) setError('Commande introuvable.');
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Erreur de connexion');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [numero]);

  const handlePay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!order) return;

    try {
      setSubmitting(true);
      setError('');
      const response = await maishapayAPI.initier(numero, { provider, walletID: walletID.trim() });

      if (response.success && response.data.statut === 'paye') {
        router.replace(`/paiement/succes/${numero}`);
      } else if (response.success && response.data.statut === 'partiel') {
        router.replace(`/paiement/succes/${numero}?partiel=1`);
      } else if (response.success && response.data.statut === 'echoue') {
        router.replace(`/paiement/echec/${numero}`);
      } else if (response.success) {
        router.push(`/paiement/retour/${numero}`);
      } else {
        setError(response.message || 'Erreur');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Impossible de contacter MaishaPay');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 animate-spin text-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="p-6 bg-muted border-border">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-foreground flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-foreground">Erreur</h2>
              <p className="text-muted-foreground mt-2">{error}</p>
              <Button onClick={() => router.push('/commandes')} className="mt-4">
                Retour aux commandes
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-500">Aucune donnee de paiement</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="p-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full border border-border bg-foreground flex items-center justify-center">
            <Smartphone className="w-8 h-8 text-background" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Paiement securise
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Commande {order.numero_commande}
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <span className="text-gray-600 dark:text-gray-400">{order.montant_paye ? 'Solde à payer' : 'Acompte à payer (50 %)'}</span>
            <span className="text-2xl font-bold text-foreground">
              {formatPrice(order.montant_restant || order.total_final * 0.5)}
            </span>
          </div>

          <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <span className="text-gray-600 dark:text-gray-400">Devise</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              USD
            </span>
          </div>

          <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <span className="text-gray-600 dark:text-gray-400">Mode</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              Sandbox (test)
            </span>
          </div>
        </div>

        <form onSubmit={handlePay} className="space-y-5">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Opérateur Mobile Money</span>
            <select
              value={provider}
              onChange={(event) => setProvider(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value="ORANGE">Orange Money</option>
              <option value="AIRTEL">Airtel Money</option>
              <option value="MPESA">M-Pesa</option>
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Numéro du portefeuille</span>
            <input
              type="tel"
              autoComplete="tel"
              required
              value={walletID}
              onChange={(event) => setWalletID(event.target.value)}
              placeholder="+243…"
              pattern="\+[1-9][0-9]{7,14}"
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            />
            <span className="block text-xs text-gray-500">Entrez le numéro au format international, par exemple +243…</span>
          </label>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              MaishaPay enverra une demande de confirmation sur ce portefeuille. Validez-la sur votre téléphone ; la commande ne sera confirmée qu’après vérification du statut auprès de MaishaPay.
            </p>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-12 font-semibold"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Envoi de la demande…
              </>
            ) : (
              <>
                <Smartphone className="w-5 h-5 mr-2" />
                Demander {formatPrice(order.montant_restant || order.total_final * 0.5)} en USD
              </>
            )}
          </Button>
        </form>

        <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
          Paiement securise par MaishaPay
        </p>
      </Card>
    </div>
  );
}
