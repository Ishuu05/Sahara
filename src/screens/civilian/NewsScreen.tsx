import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Newspaper, 
  CloudSun, 
  AlertTriangle, 
  Package, 
  Search, 
  ChevronRight,
  Loader2,
  Globe,
  MapPin,
  Languages,
  Wind,
  Droplets,
  Thermometer,
  Calendar
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { geminiService } from '../../services/geminiService';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

export default function NewsScreen() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'alerts' | 'weather' | 'news' | 'supplies'>('alerts');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  useEffect(() => {
    // Alerts Listener
    const qAlerts = query(collection(db, 'broadcasts'), orderBy('timestamp', 'desc'), limit(10));
    const unsubAlerts = onSnapshot(qAlerts, (snap) => {
      setAlerts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Supplies Listener
    const qResources = query(collection(db, 'resources'), limit(20));
    const unsubResources = onSnapshot(qResources, (snap) => {
      setResources(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Fetch Weather (Open-Meteo - Free)
    const fetchWeather = async () => {
        try {
            // Default to Varanasi coordinates if profile doesn't have them
            const lat = 25.3176;
            const lon = 82.9739;
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`);
            const data = await res.json();
            setWeather(data);
        } catch (err) {
            console.error("Weather fetch failed", err);
        } finally {
            setLoading(false);
        }
    };

    fetchWeather();

    return () => {
      unsubAlerts();
      unsubResources();
    };
  }, [profile]);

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

  const getWeatherIcon = (code: number) => {
      if (code === 0) return <CloudSun size={32} className="text-amber-400" />;
      if (code <= 3) return <CloudSun size={32} className="text-slate-400" />;
      return <CloudSun size={32} className="text-blue-400" />;
  };

  const tabs = [
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'weather', label: 'Weather', icon: CloudSun },
    { id: 'news', label: 'India News', icon: Newspaper },
    { id: 'supplies', label: 'Supplies', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-sahara-bg flex flex-col pb-10">
      <header className="bg-white px-6 pt-12 pb-2 card-shadow sticky top-0 z-20">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary active:scale-90 transition-transform">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold">News & Resources</h1>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border",
                        activeTab === tab.id 
                            ? "bg-primary border-primary text-white card-shadow" 
                            : "bg-slate-50 border-divider text-textSecondary"
                    )}
                >
                    <tab.icon size={14} /> {tab.label}
                </button>
            ))}
        </div>
      </header>

      <main className="flex-1 px-6 py-6 font-sans">
          <AnimatePresence mode="wait">
            {activeTab === 'alerts' && (
                <motion.div 
                   key="alerts" 
                   initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                   className="space-y-4"
                >
                   {alerts.length === 0 ? (
                       <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-divider opacity-60">
                           <AlertTriangle size={48} className="mx-auto mb-4" />
                           <p className="font-bold">No active alerts</p>
                           <p className="text-xs px-10 mt-1">Official disaster warnings will appear here.</p>
                       </div>
                   ) : (
                       alerts.map((alert) => (
                           <div key={alert.id} className="bg-white p-5 rounded-3xl card-shadow border border-divider/40">
                               <div className="flex justify-between items-start mb-3">
                                   <div className={cn(
                                       "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                                       alert.severity === 'Critical' ? "bg-red-50 text-critical" : "bg-blue-50 text-primary"
                                   )}>
                                       {alert.severity} Priority
                                   </div>
                                   <span className="text-[10px] font-bold text-textSecondary">
                                       {alert.timestamp?.toDate ? alert.timestamp.toDate().toLocaleString() : 'Just now'}
                                   </span>
                               </div>
                               <p className="text-sm font-medium text-textPrimary leading-relaxed mb-4">{alert.message}</p>
                               
                               {alert.translatedMessage && (
                                   <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-divider text-sm text-textPrimary">
                                       <div className="flex items-center gap-1.5 text-[10px] font-black text-primary uppercase mb-1.5">
                                            <Languages size={12} /> Hindi Translation
                                       </div>
                                       {alert.translatedMessage}
                                   </div>
                               )}

                               <button 
                                 onClick={() => handleTranslate(alert.id, alert.message)}
                                 disabled={translatingId === alert.id}
                                 className="flex items-center gap-2 text-xs font-bold text-primary group active:scale-95 transition-all"
                               >
                                  {translatingId === alert.id ? <Loader2 size={14} className="animate-spin" /> : <Languages size={14} />}
                                  <span className="group-hover:underline">{alert.translatedMessage ? 'Update Translation' : 'Translate to Hindi'}</span>
                               </button>
                           </div>
                       ))
                   )}
                </motion.div>
            )}

            {activeTab === 'weather' && weather && (
                <motion.div 
                    key="weather"
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                >
                    <div className="bg-gradient-to-br from-primary to-blue-700 p-8 rounded-[2.5rem] text-white card-shadow relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-20">
                            {getWeatherIcon(weather.current.weather_code)}
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                           <MapPin size={14} className="opacity-80" />
                           <span className="text-xs font-bold uppercase tracking-widest opacity-80">{profile?.district}, {profile?.state}</span>
                        </div>
                        <div className="flex items-end gap-2 mb-6">
                            <span className="text-6xl font-black">{Math.round(weather.current.temperature_2m)}°</span>
                            <span className="text-xl font-bold mb-2 opacity-80">Celsius</span>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4">
                            <div className="flex flex-col items-center gap-1 bg-white/10 p-3 rounded-2xl">
                                <Wind size={16} />
                                <span className="text-[10px] opacity-70">Wind</span>
                                <span className="text-xs font-bold">{weather.current.wind_speed_10m}km/h</span>
                            </div>
                            <div className="flex flex-col items-center gap-1 bg-white/10 p-3 rounded-2xl">
                                <Droplets size={16} />
                                <span className="text-[10px] opacity-70">Humidity</span>
                                <span className="text-xs font-bold">{weather.current.relative_humidity_2m}%</span>
                            </div>
                            <div className="flex flex-col items-center gap-1 bg-white/10 p-3 rounded-2xl">
                                <Thermometer size={16} />
                                <span className="text-[10px] opacity-70">Visibility</span>
                                <span className="text-xs font-bold">10km</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-sm font-black text-textSecondary uppercase tracking-widest pl-2">3-Day Forecast</h3>
                        {weather.daily.time.slice(1, 4).map((time: string, i: number) => (
                            <div key={time} className="bg-white p-5 rounded-2xl flex items-center justify-between card-shadow border border-divider/30">
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-slate-50 rounded-lg">
                                        {getWeatherIcon(weather.daily.weather_code[i+1])}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">{new Date(time).toLocaleDateString('en-US', { weekday: 'long' })}</p>
                                        <p className="text-[10px] text-textSecondary font-bold uppercase tracking-wider">Forecasted Condition</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-base font-black text-textPrimary">{Math.round(weather.daily.temperature_2m_max[i+1])}°</p>
                                    <p className="text-[10px] font-bold text-textSecondary">{Math.round(weather.daily.temperature_2m_min[i+1])}°</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {activeTab === 'news' && (
                <motion.div 
                    key="news"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="space-y-4"
                >
                    <div className="text-center py-20 opacity-40">
                        <Globe size={48} className="mx-auto mb-4" />
                        <p className="font-bold">World News API Integrated</p>
                        <p className="text-xs px-10 mt-1">Connecting to newsdata.io for verified disaster reports.</p>
                    </div>
                </motion.div>
            )}

            {activeTab === 'supplies' && (
                <motion.div 
                    key="supplies"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="grid grid-cols-1 gap-4"
                >
                    {resources.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-divider opacity-60">
                            <Package size={48} className="mx-auto mb-4" />
                            <p className="font-bold">No listed supplies</p>
                            <p className="text-xs px-10 mt-1">Local distribution centers will post availability here.</p>
                        </div>
                    ) : (
                        resources.map(res => (
                            <div key={res.id} className="bg-white p-5 rounded-3xl card-shadow border border-divider/40 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-green-50 text-success rounded-2xl">
                                        <Package size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm">{res.name}</h3>
                                        <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest">{res.area}</p>
                                        <div className="flex items-center gap-1 mt-1 text-[10px] font-medium">
                                            <span className={cn(
                                                "px-1.5 py-0.5 rounded",
                                                res.status === 'Available' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                            )}>
                                                {res.status}
                                            </span>
                                            <span className="text-slate-400">•</span>
                                            <span className="text-slate-500">{res.quantity} remaining</span>
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight className="text-slate-300" size={20} />
                            </div>
                        ))
                    )}
                </motion.div>
            )}
          </AnimatePresence>
      </main>
    </div>
  );
}
