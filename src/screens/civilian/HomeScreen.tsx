import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  AlertTriangle
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function HomeScreen() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [activeDisaster, setActiveDisaster] = useState<any>(null);
  const [latestBroadcast, setLatestBroadcast] = useState<any>(null);

  useEffect(() => {
    // Listen for active disasters
    const qDisaster = query(collection(db, 'activeDisasters'), where('regions', 'array-contains', profile?.district || 'Global'), limit(1));
    const unsubDisaster = onSnapshot(qDisaster, (snap) => {
      if (!snap.empty) {
        setActiveDisaster({ id: snap.docs[0].id, ...snap.docs[0].data() });
      } else {
        setActiveDisaster(null);
      }
    });

    // Listen for latest broadcast
    const qBroadcast = query(collection(db, 'broadcasts'), orderBy('timestamp', 'desc'), limit(1));
    const unsubBroadcast = onSnapshot(qBroadcast, (snap) => {
      if (!snap.empty) {
        setLatestBroadcast({ id: snap.docs[0].id, ...snap.docs[0].data() });
      }
    });

    return () => {
      unsubDisaster();
      unsubBroadcast();
    };
  }, [profile?.district]);

  const features = [
    { id: 'map', label: 'Map & Routes', icon: MapIcon, color: 'bg-blue-50 text-blue-600', path: '/map' },
    { id: 'chat', label: 'Sahara AI Assistant', icon: Bot, color: 'bg-purple-50 text-purple-600', path: '/chat' },
    { id: 'news', label: 'Live Updates', icon: Newspaper, color: 'bg-amber-50 text-amber-600', path: '/news' },
    { id: 'report', label: 'Report Damage', icon: Camera, color: 'bg-orange-50 text-orange-600', path: '/report' },
    { id: 'sos', label: 'SOS Emergency', icon: AlertOctagon, color: 'bg-red-600 text-white', path: '/sos', span: true },
    { id: 'resources', label: 'Resource Locator', icon: Package, color: 'bg-green-50 text-green-600', path: '/map' },
  ];

  return (
    <div className="min-h-screen bg-sahara-bg pb-24">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-6 flex items-center justify-between card-shadow">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            Namaste, {profile?.name?.split(' ')[0]} 🙏
          </h1>
          <p className="text-sm text-textSecondary">{profile?.district}, {profile?.state}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 relative bg-slate-100 rounded-full">
            <Bell size={20} />
            <span className="absolute top-0 right-0 w-3 h-3 bg-critical border-2 border-white rounded-full"></span>
          </button>
          <button onClick={() => auth.signOut()} className="p-2 bg-slate-100 rounded-full text-textSecondary">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="px-6 py-6 space-y-6">
        {/* Disaster Status Card */}
        {activeDisaster ? (
          <div className="bg-white border-l-4 border-critical p-5 rounded-2xl card-shadow flex items-start gap-4">
            <div className="p-2 bg-red-50 text-critical rounded-lg">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">{activeDisaster.type} Warning</h3>
              <p className="text-sm text-textSecondary mb-3">{activeDisaster.description}</p>
              <button 
                onClick={() => navigate('/map')}
                className="text-sm font-bold text-critical bg-red-50 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
              >
                View Safe Zone Routes
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border-l-4 border-success p-5 rounded-2xl card-shadow flex items-center gap-4">
            <div className="p-2 bg-green-50 text-success rounded-lg">
                <CheckCircle2 size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">All Clear in Your Area</h3>
              <p className="text-sm text-textSecondary">No active disasters reported in {profile?.district}.</p>
            </div>
          </div>
        )}

        {/* Feature Grid */}
        <div className="grid grid-cols-2 gap-4">
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => navigate(feature.path)}
              className={cn(
                "p-6 rounded-3xl card-shadow flex flex-col items-center justify-center gap-3 transition-transform active:scale-95 text-center",
                feature.color,
                feature.span && "col-span-2 py-8 flex-row justify-center"
              )}
            >
              <feature.icon size={feature.span ? 32 : 32} strokeWidth={feature.span ? 2.5 : 2} />
              <span className={cn("font-bold", feature.span ? "text-xl" : "text-sm")}>
                {feature.label}
              </span>
            </button>
          ))}
        </div>

        {/* Latest Update */}
        {latestBroadcast && (
          <div className="bg-white p-5 rounded-2xl card-shadow">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-textSecondary uppercase text-xs tracking-wider">Latest from Government</h3>
              <span className="text-[10px] text-textSecondary opacity-75">
                {new Date(latestBroadcast.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-sm leading-relaxed">{latestBroadcast.message}</p>
          </div>
        )}
      </main>

      {/* Navigation Tab Bar (Mobile style) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-divider px-6 py-4 flex items-center justify-between z-50">
          <button onClick={() => navigate('/')} className="flex flex-col items-center gap-1 text-primary">
            <CheckCircle2 size={24} fill="currentColor" className="opacity-10" />
            <span className="text-[10px] font-bold">Home</span>
          </button>
          <button onClick={() => navigate('/map')} className="flex flex-col items-center gap-1 text-textSecondary">
            <MapIcon size={24} />
            <span className="text-[10px] font-medium">Map</span>
          </button>
          <button onClick={() => navigate('/sos')} className="flex flex-col items-center gap-1 text-critical">
            <div className="bg-critical p-3 rounded-full -mt-10 border-4 border-sahara-bg card-shadow text-white">
                <AlertOctagon size={28} />
            </div>
            <span className="text-[10px] font-bold text-critical">SOS</span>
          </button>
          <button onClick={() => navigate('/chat')} className="flex flex-col items-center gap-1 text-textSecondary">
            <Bot size={24} />
            <span className="text-[10px] font-medium">Sahara AI</span>
          </button>
          <button onClick={() => navigate('/news')} className="flex flex-col items-center gap-1 text-textSecondary">
            <Newspaper size={24} />
            <span className="text-[10px] font-medium">Updates</span>
          </button>
      </nav>
    </div>
  );
}
