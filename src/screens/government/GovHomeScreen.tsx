import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  Map as MapIcon, 
  Settings, 
  Users, 
  ShieldAlert, 
  Construction, 
  Send,
  Plus,
  Package,
  Activity,
  ChevronRight,
  TrendingUp,
  LayoutDashboard,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot, limit, addDoc, serverTimestamp, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export default function GovHomeScreen() {
  const navigate = useNavigate();
  const { profile, user, logout } = useAuth();
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [newBroadcast, setNewBroadcast] = useState({ message: '', severity: 'High' });

  useEffect(() => {
    // SOS Alerts Listener (Active only)
    const qSos = query(
      collection(db, 'sosAlerts'), 
      where('status', '==', 'active'),
      orderBy('timestamp', 'desc')
    );
    const unsubSos = onSnapshot(qSos, (snap) => {
      setSosAlerts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Recent Infra Reports (Pending)
    const qReports = query(
      collection(db, 'infrastructureReports'),
      where('status', '==', 'pending'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    const unsubReports = onSnapshot(qReports, (snap) => {
      setReports(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubSos();
      unsubReports();
    };
  }, []);

  const handleSendBroadcast = async () => {
    if (!newBroadcast.message) return;
    try {
        await addDoc(collection(db, 'broadcasts'), {
            ...newBroadcast,
            senderId: user?.uid,
            senderName: profile?.name,
            district: profile?.district,
            timestamp: serverTimestamp()
        });
        setShowBroadcastModal(false);
        setNewBroadcast({ message: '', severity: 'High' });
    } catch (err) {
        console.error(err);
    }
  };

  const markSosResolved = async (id: string) => {
      try {
          await updateDoc(doc(db, 'sosAlerts', id), { status: 'resolved' });
      } catch (err) {
          console.error(err);
      }
  };

  const stats = [
    { label: 'Active SOS', value: sosAlerts.length, color: 'text-critical', bg: 'bg-red-50' },
    { label: 'Infra Reports', value: reports.length, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Share Links', value: 12, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Relief Camps', value: 4, color: 'text-success', bg: 'bg-green-50' },
  ];

  return (
    <div className="min-h-screen bg-sahara-bg pb-24">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-6 flex items-center justify-between card-shadow sticky top-0 z-20">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <LayoutDashboard className="text-primary" size={20} />
           </div>
           <div>
              <h1 className="text-lg font-black text-textPrimary leading-none">Government HQ</h1>
              <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest mt-1">Status: Active Monitor</p>
           </div>
        </div>
        <div className="flex items-center gap-2">
            <button className="w-10 h-10 bg-slate-50 border border-divider rounded-xl flex items-center justify-center relative active:scale-90 transition-transform">
                <Bell size={20} />
                <div className="absolute top-2 right-2 w-2 h-2 bg-critical rounded-full ring-2 ring-white" />
            </button>
            <button onClick={logout} className="w-10 h-10 bg-slate-50 border border-divider rounded-xl flex items-center justify-center active:scale-90 transition-transform">
                <Settings size={20} />
            </button>
        </div>
      </header>

      <main className="p-6 space-y-8">
        {/* Welcome Area */}
        <div className="space-y-1">
           <h2 className="text-2xl font-black text-textPrimary">Namaste, {profile?.name || 'Administrator'} 👋</h2>
           <p className="text-sm font-medium text-textSecondary">Overseeing disaster response for <strong>{profile?.district}</strong> district.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
                <div key={stat.label} className="bg-white p-5 rounded-[2rem] card-shadow border border-divider/40">
                    <p className="text-[10px] font-black text-textSecondary uppercase tracking-widest mb-1">{stat.label}</p>
                    <div className="flex items-baseline gap-2">
                       <span className={cn("text-3xl font-black", stat.color)}>{stat.value}</span>
                       <TrendingUp size={14} className="text-success opacity-50" />
                    </div>
                </div>
            ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
           <button 
             onClick={() => setShowBroadcastModal(true)}
             className="flex-1 h-14 bg-primary text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-all"
           >
              <Send size={18} /> SEND BROADCAST
           </button>
           <button 
             onClick={() => navigate('/government/resources')}
             className="flex-1 h-14 bg-white border-2 border-divider text-textPrimary rounded-2xl font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
           >
              <Package size={18} /> RESOURCES
           </button>
        </div>

        {/* Critical SOS Radar */}
        <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-black text-textSecondary uppercase tracking-[0.2em] flex items-center gap-2">
                   <ShieldAlert size={14} className="text-critical" /> Active SOS List
                </h3>
                <Activity size={14} className="text-critical animate-pulse" />
            </div>

            {sosAlerts.length > 0 ? (
                <div className="space-y-4">
                    {sosAlerts.map((sos) => (
                        <div key={sos.id} className="bg-white p-5 rounded-[2.5rem] card-shadow border border-critical/10 flex items-center justify-between pr-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-red-50 text-critical rounded-2xl flex items-center justify-center font-black text-xl">
                                   {sos.name[0]}
                                </div>
                                <div>
                                    <h4 className="font-black text-textPrimary">{sos.name}</h4>
                                    <p className="text-[10px] font-bold text-critical uppercase tracking-widest flex items-center gap-1">
                                        <MapPin size={10} /> {sos.district}
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => markSosResolved(sos.id)}
                                className="w-10 h-10 bg-success text-white rounded-xl flex items-center justify-center shadow-lg shadow-success/20 active:scale-90 transition-transform"
                            >
                                <CheckCircle2 size={20} />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white py-12 text-center rounded-[2.5rem] border border-dashed border-divider/50">
                    <ShieldAlert size={40} className="mx-auto text-slate-200 mb-3" />
                    <p className="text-xs font-bold text-textSecondary px-10">No active emergency alerts at this moment.</p>
                </div>
            )}
        </section>

        {/* Infrastucture Queue */}
        <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-black text-textSecondary uppercase tracking-[0.2em] flex items-center gap-2">
                   <Construction size={14} className="text-amber-600" /> Pending Reports
                </h3>
                <button onClick={() => navigate('/government/reports')} className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">View All</button>
            </div>

            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 px-2">
                {reports.map((report) => (
                    <div 
                        key={report.id} 
                        onClick={() => navigate('/government/reports')}
                        className="min-w-[280px] bg-white rounded-3xl card-shadow border border-divider/50 overflow-hidden cursor-pointer"
                    >
                        <img src={report.imageUrl} className="w-full h-32 object-cover" alt="Damage" />
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-sm">{report.type} Check</h4>
                                <span className={cn(
                                    "px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest text-white",
                                    report.aiAssessment?.severity === 'Critical' ? "bg-critical" : "bg-orange-500"
                                )}>
                                    {report.aiAssessment?.severity}
                                </span>
                            </div>
                            <p className="text-[10px] text-textSecondary font-medium line-clamp-2 italic">"{report.description}"</p>
                        </div>
                    </div>
                ))}
                {reports.length === 0 && (
                    <div className="w-full bg-white py-12 text-center rounded-3xl border border-dashed border-divider/50">
                        <p className="text-xs font-bold text-textSecondary">All structural reports are resolved.</p>
                    </div>
                )}
            </div>
        </section>
      </main>

      {/* Broadcast Modal */}
      <AnimatePresence>
        {showBroadcastModal && (
          <div className="fixed inset-0 bg-textPrimary/40 backdrop-blur-sm flex items-end justify-center z-50">
            <motion.div 
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               className="bg-white w-full max-w-xl rounded-t-[3rem] p-8 shadow-2xl space-y-6"
            >
               <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-black text-textPrimary">New Broadcast</h2>
                    <p className="text-xs font-bold text-textSecondary uppercase tracking-widest mt-1">Target: {profile?.district} Citizens</p>
                  </div>
                  <button onClick={() => setShowBroadcastModal(false)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-textSecondary">×</button>
               </div>

               <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-widest ml-2">Message Content</label>
                    <textarea 
                        className="w-full p-6 bg-slate-50 rounded-3xl border-2 border-transparent focus:border-primary/20 outline-none transition-all text-sm font-medium h-32 resize-none"
                        placeholder="Warning: Coastal areas of Varanasi should expect high winds..."
                        value={newBroadcast.message}
                        onChange={(e) => setNewBroadcast({...newBroadcast, message: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-widest ml-2">Severity Level</label>
                    <div className="flex gap-2">
                        {['High', 'Critical'].map((level) => (
                            <button
                                key={level}
                                onClick={() => setNewBroadcast({...newBroadcast, severity: level})}
                                className={cn(
                                    "px-6 py-3 rounded-2xl text-xs font-black transition-all",
                                    newBroadcast.severity === level ? "bg-primary text-white" : "bg-slate-100 text-textSecondary"
                                )}
                            >
                                {level.toUpperCase()}
                            </button>
                        ))}
                    </div>
                  </div>
               </div>

               <button 
                 onClick={handleSendBroadcast}
                 className="w-full h-16 bg-primary text-white rounded-3xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20"
               >
                  <Send size={24} /> Dispatch Warning
               </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-divider px-8 flex items-center justify-between z-40">
           {[
               { id: 'home', icon: LayoutDashboard, route: '/' },
               { id: 'map', icon: MapIcon, route: '/government/map' },
               { id: 'resources', icon: Package, route: '/government/resources' },
               { id: 'reports', icon: Construction, route: '/government/reports' }
           ].map(item => (
                <button 
                  key={item.id} 
                  onClick={() => navigate(item.route)}
                  className={cn(
                      "p-3 rounded-2xl transition-all active:scale-90",
                      window.location.pathname === item.route ? "bg-primary text-white card-shadow" : "text-slate-400"
                  )}
                >
                    <item.icon size={24} />
                </button>
           ))}
      </nav>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
