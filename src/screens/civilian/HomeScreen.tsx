import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { collection, query, where, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  Map as MapIcon, 
  Bot, 
  Newspaper, 
  Camera, 
  AlertOctagon, 
  Package, 
  Bell, 
  CheckCircle2, 
  LogOut,
  AlertTriangle,
  Settings,
  XCircle,
  RefreshCcw
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function HomeScreen() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [activeDisaster, setActiveDisaster] = useState<any>(null);
  const [latestBroadcast, setLatestBroadcast] = useState<any>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fallback Demo Data
  const DEMO_DISASTER = {
    type: 'Monsoon Flood',
    description: 'Heavy rainfall expected in the next 24 hours. River levels rising. Evacuate low-lying areas.',
    regions: ['Varanasi', 'Patna']
  };

  const DEMO_BROADCAST = {
    message: 'Medical supplies have arrived at the District Sports Complex. Citizens can collect rations from 10 AM to 4 PM.',
    timestamp: new Date().toISOString()
  };

  useEffect(() => {
    if (!profile) return;
    
    setLoading(true);
    setError(null);

    const loadData = async () => {
        try {
            // Listen for active disasters
            const qDisaster = query(collection(db, 'activeDisasters'), where('regions', 'array-contains', profile?.district || 'Varanasi'), limit(1));
            const unsubDisaster = onSnapshot(qDisaster, (snap) => {
              if (!snap.empty) {
                setActiveDisaster({ id: snap.docs[0].id, ...snap.docs[0].data() });
              } else {
                setActiveDisaster(null); // Will trigger fallback in UI
              }
            });

            // Listen for latest broadcast
            const qBroadcast = query(collection(db, 'broadcasts'), orderBy('timestamp', 'desc'), limit(1));
            const unsubBroadcast = onSnapshot(qBroadcast, (snap) => {
              if (!snap.empty) {
                setLatestBroadcast({ id: snap.docs[0].id, ...snap.docs[0].data() });
              } else {
                setLatestBroadcast(null);
              }
            });

            // Mock unread notifications for now or use real count if collection exists
            const qNotify = query(collection(db, 'notifications'), where('userId', '==', user?.uid), where('read', '==', false));
            const unsubNotify = onSnapshot(qNotify, (snap) => {
                setUnreadNotifications(snap.size);
            });

            setLoading(false);

            return () => {
              unsubDisaster();
              unsubBroadcast();
              unsubNotify();
            };
        } catch (err: any) {
            console.error(err);
            setError("Failed to fetch real-time updates. Please check your connection.");
            setLoading(false);
        }
    };

    loadData();
  }, [profile, user?.uid]);

  const features = [
    { id: 'map', label: 'Safety Map', icon: MapIcon, color: 'bg-blue-50 text-blue-600', border: 'border-blue-100', path: '/map' },
    { id: 'chat', label: 'Sahara AI', icon: Bot, color: 'bg-purple-50 text-purple-600', border: 'border-purple-100', path: '/chat' },
    { id: 'news', label: 'Live News', icon: Newspaper, color: 'bg-amber-50 text-amber-600', border: 'border-amber-100', path: '/news' },
    { id: 'report', label: 'Infra Report', icon: Camera, color: 'bg-orange-50 text-orange-600', border: 'border-orange-100', path: '/report' },
    { id: 'sos', label: 'EMERGENCY SOS', icon: AlertOctagon, color: 'bg-red-600 text-white', border: 'border-red-700', path: '/sos', span: true },
    { id: 'resources', label: 'Supplies', icon: Package, color: 'bg-green-50 text-green-600', border: 'border-green-100', path: '/news' }, // Resources moved to news supply tab
  ];

  if (loading) {
      return (
          <div className="min-h-screen bg-sahara-bg px-6 pt-12 space-y-6">
              <div className="h-16 bg-white rounded-2xl animate-pulse" />
              <div className="h-32 bg-white rounded-3xl animate-pulse" />
              <div className="grid grid-cols-2 gap-4">
                  {[1,2,3,4,5].map(i => <div key={i} className="h-24 bg-white rounded-2xl animate-pulse" />)}
              </div>
          </div>
      );
  }

  if (error) {
      return (
          <div className="min-h-screen bg-sahara-bg flex flex-col items-center justify-center p-10 text-center">
              <XCircle size={64} className="text-red-400 mb-4" />
              <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
              <p className="text-sm text-textSecondary mb-6">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold"
              >
                  <RefreshCcw size={18} /> Retry
              </button>
          </div>
      );
  }

  const broadcastToShow = latestBroadcast || DEMO_BROADCAST;
  const disasterToShow = activeDisaster || (profile?.district === 'Varanasi' ? DEMO_DISASTER : null);

  return (
    <div className="min-h-screen bg-sahara-bg pb-24">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-6 flex items-center justify-between card-shadow sticky top-0 z-40">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            Namaste, {profile?.name?.split(' ')[0] || 'Friend'} 🙏
          </h1>
          <p className="text-xs font-medium text-textSecondary">{profile?.district || 'Location Unknown'}, {profile?.state || 'India'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2.5 relative bg-slate-50 border border-divider rounded-xl active:bg-slate-100 transition-colors">
            <Bell size={20} className="text-textPrimary" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-critical text-white text-[10px] font-bold rounded-full border-2 border-white px-1">
                {unreadNotifications}
              </span>
            )}
          </button>
          <button onClick={() => navigate('/settings')} className="p-2.5 bg-slate-50 border border-divider rounded-xl text-textSecondary active:bg-slate-100 transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="px-6 py-8 space-y-8">
        {/* Disaster Status Card */}
        {disasterToShow ? (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border-l-4 border-critical p-5 rounded-3xl card-shadow flex items-start gap-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <AlertTriangle size={80} />
            </div>
            <div className="p-2 bg-red-50 text-critical rounded-xl shrink-0">
              <AlertTriangle size={28} />
            </div>
            <div className="flex-1 relative z-10">
              <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-black text-xs text-critical uppercase tracking-widest">{disasterToShow.type} Warning</h3>
                  {!activeDisaster && <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold">DEMO</span>}
              </div>
              <p className="text-sm font-medium text-textPrimary leading-snug mb-4">{disasterToShow.description}</p>
              <button 
                onClick={() => navigate('/map')}
                className="w-full flex items-center justify-center gap-2 text-sm font-bold text-white bg-critical py-3 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-critical/20"
              >
                <MapIcon size={18} /> View Evacuation Routes
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="bg-white border-l-4 border-success p-5 rounded-3xl card-shadow flex items-center gap-4">
            <div className="p-3 bg-green-50 text-success rounded-2xl shrink-0">
                <CheckCircle2 size={32} />
            </div>
            <div>
              <h3 className="font-bold text-lg">Safe Zone — All Clear</h3>
              <p className="text-xs font-medium text-textSecondary leading-relaxed">No active threats reported in your immediate vicinity. Stay alert to weather changes.</p>
            </div>
          </div>
        )}

        {/* Feature Grid */}
        <section>
            <h2 className="text-sm font-black text-textSecondary uppercase tracking-widest mb-4">Quick Tools</h2>
            <div className="grid grid-cols-2 gap-4">
            {features.map((feature) => (
                <button
                key={feature.id}
                onClick={() => navigate(feature.path)}
                className={cn(
                    "p-6 rounded-[2.5rem] card-shadow flex flex-col items-center justify-center gap-3 transition-all active:scale-95 text-center border",
                    feature.color,
                    feature.border,
                    feature.span && "col-span-2 py-8 flex-row justify-center gap-4 bg-gradient-to-r from-red-600 to-red-500 text-white border-none"
                )}
                >
                <feature.icon size={feature.span ? 32 : 32} strokeWidth={feature.span ? 3 : 2} />
                <span className={cn("font-bold tracking-tight", feature.span ? "text-xl" : "text-sm leading-tight")}>
                    {feature.label}
                </span>
                </button>
            ))}
            </div>
        </section>

        {/* Latest Update */}
        <section>
            <h2 className="text-sm font-black text-textSecondary uppercase tracking-widest mb-4">Official Updates</h2>
            <div className="bg-white p-6 rounded-[2rem] card-shadow border border-divider/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                    <Newspaper size={60} />
                </div>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Broadcast</span>
                    </div>
                    <span className="text-[10px] font-bold text-textSecondary bg-slate-100 px-2 py-1 rounded">
                        {new Date(broadcastToShow.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-textPrimary">{broadcastToShow.message}</p>
                {!latestBroadcast && <p className="mt-3 text-[10px] font-bold text-slate-400 italic">No recent broadcasts, showing simulated history.</p>}
            </div>
        </section>
      </main>

      {/* Navigation Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-divider px-6 py-4 flex items-center justify-between z-50 rounded-t-3xl shadow-2xl">
          <button onClick={() => navigate('/')} className="flex flex-col items-center gap-1.5 transition-colors text-primary">
            <div className="relative">
                <CheckCircle2 size={24} />
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-tighter">Home</span>
          </button>
          <button onClick={() => navigate('/map')} className="flex flex-col items-center gap-1.5 transition-colors text-textSecondary hover:text-primary">
            <MapIcon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Map</span>
          </button>
          <button onClick={() => navigate('/sos')} className="group flex flex-col items-center gap-1">
            <div className="bg-gradient-to-br from-red-600 to-red-500 p-3.5 rounded-2xl -mt-12 border-4 border-white card-shadow text-white group-active:scale-90 transition-transform">
                <AlertOctagon size={28} strokeWidth={2.5} />
            </div>
            <span className="text-[10px] font-black text-critical uppercase tracking-tighter mt-1">SOS</span>
          </button>
          <button onClick={() => navigate('/chat')} className="flex flex-col items-center gap-1.5 transition-colors text-textSecondary hover:text-primary">
            <Bot size={24} />
            <span className="text-[10px] font-bold uppercase tracking-tighter text-center">Sahara AI</span>
          </button>
          <button onClick={() => navigate('/news')} className="flex flex-col items-center gap-1.5 transition-colors text-textSecondary hover:text-primary">
            <Newspaper size={24} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">News</span>
          </button>
      </nav>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
