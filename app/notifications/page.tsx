'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { notificationsAPI, type UserNotification } from '@/lib/api';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const response = await notificationsAPI.getAll({ per_page: 50 });
      if (response.success) setNotifications(response.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAllAsRead = async () => {
    await notificationsAPI.markAllAsRead();
    setNotifications((current) => current.map((notification) => ({ ...notification, est_lu: true })));
  };

  const markAsRead = async (notification: UserNotification) => {
    if (!notification.est_lu) {
      await notificationsAPI.markAsRead(notification.id);
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, est_lu: true } : item));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Suivez vos commandes, paiements et offres.</p>
        </div>
        <Button variant="outline" onClick={markAllAsRead} disabled={!notifications.some((item) => !item.est_lu)}>
          <CheckCheck className="w-4 h-4 mr-2" /> Tout lire
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin" /></div>
      ) : notifications.length === 0 ? (
        <Card className="p-12 text-center"><Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" /><p>Aucune notification.</p></Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Card key={notification.id} className={`p-4 border-border ${notification.est_lu ? 'bg-card' : 'bg-muted'}`}>
              <button type="button" onClick={() => markAsRead(notification)} className="w-full text-left">
                <div className="flex gap-3">
                  <Bell className="w-5 h-5 mt-1 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3"><h2 className="font-semibold">{notification.titre}</h2><time className="text-xs text-muted-foreground">{notification.date}</time></div>
                    <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    {notification.lien && <Link href={notification.lien} onClick={() => markAsRead(notification)} className="inline-block mt-2 text-sm underline">Ouvrir</Link>}
                  </div>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
