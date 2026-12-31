import React from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, clearNotifications } = useAppStore();
  return (
    <div className="space-y-3">
      <div className="flex justify-between"><h1 className="text-2xl font-extrabold">Notifikasi</h1><button onClick={clearNotifications} className="text-xs text-rose-500">Bersihkan</button></div>
      {notifications.map((n) => (<div key={n.id} className="soft-card p-4 flex justify-between"><div><p className="font-bold text-sm">{n.title}</p><p className="text-xs text-slate-500">{n.message}</p></div>{!n.read && <button onClick={() => markNotificationRead(n.id)} className="text-xs text-[#6D5DF6]">Tandai dibaca</button>}</div>))}
    </div>
  );
};
