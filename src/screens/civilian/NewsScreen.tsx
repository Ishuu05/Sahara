import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { geminiService } from '../../services/geminiService';
import { 
  ArrowLeft, 
  Newspaper, 
  AlertCircle, 
  CloudRain, 
  Package, 
  Truck,
  TrendingUp,
  Clock,
  Languages,
  Loader2
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function NewsScreen() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('Gov');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'broadcasts'), orderBy('timestamp', 'desc'), limit(10));
    const unsub = onSnapshot(q, (snap) => {
      setAlerts(snap.docs.map(doc => ({ id: doc.id, ...doc.data(), translatedMessage: null })));
    });
    return () => unsub();
  }, []);

  const handleTranslate = async (id: string, text: string) => {
    setTranslatingId(id);
    try {
      const translated = await geminiService.translate(text, 'Hindi');
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, translatedMessage: translated } : a));
    } catch (err) {
      console.error(err);
    } finally {
      setTranslatingId(null);
    }
  };

  const tabs = [
    { id: 'Gov', label: 'Gov Alerts', icon: AlertCircle },
    { id: 'Weather', label: 'Weather', icon: CloudRain },
    { id: 'Supplies', label: 'Supplies', icon: Package },
    { id: 'Evac', label: 'Evac Info', icon: Truck },
  ];

  return (
    <div className="min-h-screen bg-sahara-bg pb-10">
      <header className="bg-white px-6 pt-12 pb-6 card-shadow flex items-center justify-between sticky top-0 z-20">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary bg-slate-50 rounded-full">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-bold">Updates & News</h1>
         </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-divider px-6 flex gap-6 overflow-x-auto no-scrollbar py-1">
         {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex flex-col items-center gap-2 py-4 border-b-2 transition-all min-w-[70px]",
                tab === t.id ? "border-primary text-primary" : "border-transparent text-textSecondary"
              )}
            >
               <t.icon size={20} />
               <span className="text-[10px] font-bold uppercase tracking-widest">{t.label}</span>
            </button>
         ))}
      </div>

      <main className="p-6 space-y-6">
         {tab === 'Gov' && (
           <div className="space-y-4">
              {alerts.length > 0 ? alerts.map((alert) => (
                <div key={alert.id} className="bg-white p-5 rounded-2xl card-shadow border border-divider/50">
                   <div className="flex items-center justify-between mb-3">
                      <div className={cn(
                        "px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest",
                        alert.severity === 'Critical' ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                       )}>
                        {alert.severity} ALERT
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-textSecondary opacity-60">
                         <Clock size={12} /> {alert.timestamp ? new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </div>
                   </div>
                   <h3 className="font-bold text-base mb-2">{alert.type || 'Emergency Broadcast'}</h3>
                   <div className="space-y-3">
                      <p className="text-sm leading-relaxed text-textPrimary">{alert.message}</p>
                      {alert.translatedMessage && (
                        <div className="p-3 bg-sahara-bg rounded-xl border border-divider">
                           <p className="text-xs font-bold text-primary mb-1 flex items-center gap-2">
                             <Languages size={14} /> Hindi Translation
                           </p>
                           <p className="text-sm leading-relaxed">{alert.translatedMessage}</p>
                        </div>
                      )}
                   </div>
                   <div className="mt-4 pt-4 border-t border-divider flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-textSecondary max-w-[60%]">Issued for: {alert.districts?.join(', ') || 'All Regions'}</span>
                      <button 
                        onClick={() => handleTranslate(alert.id, alert.message)}
                        disabled={translatingId === alert.id}
                        className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline disabled:opacity-50"
                      >
                        {translatingId === alert.id ? <Loader2 size={12} className="animate-spin" /> : <Languages size={12} />}
                        {alert.translatedMessage ? 'Update Translation' : 'Translate to Hindi'}
                      </button>
                   </div>
                </div>
              )) : (
                <div className="bg-white p-10 rounded-2xl border border-divider/50 text-center space-y-3">
                   <AlertCircle className="mx-auto opacity-10" size={48} />
                   <p className="text-textSecondary text-sm">No new government alerts for your region.</p>
                </div>
              )}
           </div>
         )}

         {tab === 'Weather' && (
            <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-8 rounded-[40px] text-white card-shadow relative overflow-hidden">
                    <CloudRain className="absolute -right-4 -bottom-4 w-40 h-40 opacity-10" />
                    <div className="relative z-10">
                       <p className="text-sm opacity-80 uppercase font-black tracking-widest mb-1">Local Forecast</p>
                       <div className="flex items-baseline gap-2">
                          <h2 className="text-6xl font-black">24°</h2>
                          <span className="text-xl opacity-70">Clouds</span>
                       </div>
                       <p className="text-sm mt-4 font-medium opacity-90">High: 28° • Low: 19°</p>
                       <p className="text-xs mt-1 opacity-70">Rain likely after 4:00 PM</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl card-shadow border border-divider/50">
                   <h3 className="font-bold flex items-center gap-2 mb-4">
                      <TrendingUp size={20} className="text-primary" /> Potential Rainfall
                   </h3>
                   <div className="h-24 flex items-end gap-3 px-2">
                      {[40, 20, 60, 80, 50, 30, 45].map((h, i) => (
                        <div key={i} className="flex-1 bg-blue-100 rounded-t-lg relative group">
                           <div className="absolute bottom-0 left-0 right-0 bg-primary rounded-t-lg transition-all" style={{ height: `${h}%` }} />
                        </div>
                      ))}
                   </div>
                   <div className="flex justify-between mt-2 px-1 text-[10px] font-bold text-textSecondary uppercase tracking-widest">
                      <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                   </div>
                </div>
            </div>
         )}
      </main>
    </div>
  );
}
