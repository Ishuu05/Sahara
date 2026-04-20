import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldAlert, 
  Users, 
  Package, 
  MapPin, 
  Bell, 
  LogOut, 
  TrendingUp,
  Camera,
  ChevronRight,
  Plus
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function GovHomeScreen() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    sos: 0,
    reports: 0,
    civilians: 0,
    resources: 0
  });
  const [activeSOS, setActiveSOS] = useState<any[]>([]);

  useEffect(() => {
    if (!profile?.district) return;

    // Listen for SOS alerts in district
    const qSOS = query(collection(db, 'sosAlerts'), where('district', '==', profile.district), where('status', '==', 'active'));
    const unsubSOS = onSnapshot(qSOS, (snap) => {
      setStats(prev => ({ ...prev, sos: snap.size }));
      setActiveSOS(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Listen for reports
    const qReports = query(collection(db, 'infrastructureReports'), where('status', '==', 'pending'));
    const unsubReports = onSnapshot(qReports, (snap) => {
      setStats(prev => ({ ...prev, reports: snap.size }));
    });

    return () => {
      unsubSOS();
      unsubReports();
    };
  }, [profile?.district]);

  const statCards = [
    { label: 'Active SOS', value: stats.sos, color: 'bg-red-50 text-red-600', icon: ShieldAlert },
    { label: 'Unchecked Damage', value: stats.reports, color: 'bg-orange-50 text-orange-600', icon: Camera },
    { label: 'Civilians Online', value: stats.civilians, color: 'bg-blue-50 text-blue-600', icon: Users },
    { label: 'Resource Alerts', value: stats.resources, color: 'bg-amber-50 text-amber-600', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-sahara-bg pb-24">
      {/* Header */}
      <header className="bg-primary px-6 pt-12 pb-8 text-white rounded-b-[32px] border-b-4 border-white/10 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              Sahara Command
            </h1>
            <div className="flex items-center gap-2 text-white/80 text-sm mt-1">
              <span className="bg-white/20 px-3 py-0.5 rounded-full backdrop-blur-md border border-white/10">Officer {profile?.name?.split(' ')[1] || profile?.name}</span>
              <span className="opacity-60">•</span>
              <span>{profile?.district}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-2.5 bg-white/15 rounded-full backdrop-blur-md relative">
              <Bell size={20} />
              {stats.sos > 0 && <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-primary" />}
            </button>
            <button onClick={() => auth.signOut()} className="p-2.5 bg-white/15 rounded-full backdrop-blur-md">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="px-6 -mt-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {statCards.map((card) => (
            <div key={card.label} className="bg-white p-5 rounded-2xl card-shadow border border-divider/50">
              <div className={cn("p-2 rounded-xl inline-flex mb-3", card.color)}>
                <card.icon size={20} />
              </div>
              <p className="text-3xl font-black text-textPrimary leading-none mb-1">{card.value}</p>
              <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">{card.label}</p>
            </div>
          ))}
        </div>

        {/* SOS Panel */}
        <section className="bg-white rounded-3xl card-shadow overflow-hidden">
           <div className="p-5 border-b border-divider flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <h2 className="font-bold text-lg">Urgent SOS Alerts</h2>
                 <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-lg text-xs font-bold animate-pulse">{stats.sos} ACTIVE</span>
              </div>
              <button onClick={() => navigate('/map')} className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                Live Map <ChevronRight size={16} />
              </button>
           </div>
           
           <div className="divide-y divide-divider max-h-80 overflow-y-auto">
              {activeSOS.length > 0 ? activeSOS.map((sos) => (
                <div key={sos.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                   <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 shrink-0 relative">
                      <ShieldAlert size={24} />
                      <div className="absolute inset-0 rounded-full border-2 border-red-500 animate-ping opacity-25" />
                   </div>
                   <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm truncate">{sos.name}</h3>
                      <p className="text-xs text-textSecondary flex items-center gap-1">
                        <MapPin size={12} /> {sos.lat?.toFixed(4)}, {sos.lng?.toFixed(4)}
                      </p>
                   </div>
                   <button className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-xl active:scale-95 transition-transform">
                      Action
                   </button>
                </div>
              )) : (
                <div className="p-12 text-center text-textSecondary">
                   <CheckCircle2 className="mx-auto mb-3 text-success opacity-20" size={48} />
                   <p className="text-sm">No active SOS alerts in your district.</p>
                </div>
              )}
           </div>
        </section>

        {/* Quick Actions */}
        <div className="space-y-3">
           <h3 className="text-xs font-bold text-textSecondary uppercase tracking-widest px-1">Quick Actions</h3>
           <button 
             onClick={() => navigate('/broadcast')}
             className="w-full bg-white p-5 rounded-2xl card-shadow flex items-center justify-between group active:scale-[0.99] transition-transform"
           >
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-amber-50 text-amber-600 rounded-xl group-hover:bg-amber-100 transition-colors">
                    <TrendingUp size={24} />
                 </div>
                 <div className="text-left">
                    <p className="font-bold">Issue District Broadcast</p>
                    <p className="text-xs text-textSecondary">Notify all civilians in {profile?.district}</p>
                 </div>
              </div>
              <ChevronRight className="text-textSecondary" />
           </button>
        </div>
      </main>

      {/* Floating Action Button */}
      <button className="fixed bottom-28 right-6 w-14 h-14 bg-primary text-white rounded-2xl card-shadow flex items-center justify-center active:scale-90 transition-transform z-10">
        <Plus size={32} />
      </button>

      {/* Gov Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-divider px-6 py-4 flex items-center justify-between z-50">
          <button className="flex flex-col items-center gap-1 text-primary">
            <TrendingUp size={24} />
            <span className="text-[10px] font-bold">Command</span>
          </button>
          <button onClick={() => navigate('/map')} className="flex flex-col items-center gap-1 text-textSecondary">
            <MapPin size={24} />
            <span className="text-[10px] font-medium">Live Map</span>
          </button>
          <button onClick={() => navigate('/gov/reports')} className="flex flex-col items-center gap-1 text-textSecondary relative">
            <Camera size={24} />
            <span className="text-[10px] font-medium">Damage</span>
            {stats.reports > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-orange-500 rounded-full" />}
          </button>
          <button className="flex flex-col items-center gap-1 text-textSecondary">
            <Package size={24} />
            <span className="text-[10px] font-medium">Resources</span>
          </button>
      </nav>
    </div>
  );
}

// Internal icons helper for fallback
function CheckCircle2(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
