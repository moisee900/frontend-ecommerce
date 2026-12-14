'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, MessageCircle, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ContactPage() {
  const contactEmail = 'vitalheritier1@gmail.com';
  const contactPhone = '+243815421445';
  const contactAddress = 'Lukanga';

  const contactItems = [
    {
      icon: Mail,
      title: 'Email',
      value: contactEmail,
      href: `mailto:${contactEmail}`,
      action: 'Envoyer un email',
    },
    {
      icon: Phone,
      title: 'Téléphone',
      value: contactPhone,
      href: `tel:${contactPhone}`,
      action: 'Appeler maintenant',
    },
    {
      icon: MapPin,
      title: 'Adresse',
      value: contactAddress,
      href: 'https://www.google.com/maps',
      action: 'Voir la localisation',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16 lg:py-20 space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4"
      >
        <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted text-foreground text-sm font-medium">
          <MessageCircle className="w-4 h-4" />
          Contact
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-gray-100">
          Parlons de votre projet
        </h1>
        <p className="max-w-2xl mx-auto text-gray-600 dark:text-gray-400 text-base sm:text-lg">
          Une question, une commande ou un besoin de support ? Utilisez les coordonnées ci-dessous pour nous joindre rapidement.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {contactItems.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <Card className="h-full p-6 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow">
                <div className="w-14 h-14 rounded-2xl bg-foreground flex items-center justify-center mb-5">
                  <Icon className="w-7 h-7 text-background" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{item.title}</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-5 break-words">{item.value}</p>
                <Button asChild className="w-full gap-2">
                  <Link href={item.href} target={item.title === 'Adresse' ? '_blank' : undefined} rel={item.title === 'Adresse' ? 'noopener noreferrer' : undefined}>
                    {item.action}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <Card className="p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white border-0">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Disponibilité</h2>
              <p className="text-slate-300 leading-relaxed">
                Nous répondons dès que possible aux demandes reçues par email, téléphone ou WhatsApp.
                Pour une prise en charge plus rapide, indiquez votre numéro de commande si votre demande concerne un achat.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6 sm:p-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">Besoin d’aide tout de suite ?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Si votre demande est urgente, appelez-nous directement ou envoyez un message WhatsApp au numéro indiqué.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="gap-2">
              <a href={`tel:${contactPhone}`}>
                <Phone className="w-4 h-4" />
                Appeler
              </a>
            </Button>
            <Button asChild variant="outline" className="gap-2">
              <a href={`https://wa.me/${contactPhone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </Button>
            <Button asChild variant="secondary" className="gap-2">
              <Link href="/produits">
                Continuer vers la boutique
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
