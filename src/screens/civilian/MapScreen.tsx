import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  ShieldCheck, 
  Package, 
  Hospital,
  Search,
  WifiOff,
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function MapScreen() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleStatus = () => setOffline(!navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const safeZones = [
    { id: 1, name: 'Sankat Mochan Temple', type: 'Shelter', distance: '1.2 km', status: 'Safe' },
    { id: 2, name: 'District Sports Complex', type: 'Evacuation Center', distance: '2.8 km', status: 'Full' },
    { id: 3, name: 'City Hospital Wing B', type: 'Medical', distance: '0.8 km', status: 'Safe' },
  ];

  return (
    <div className="flex flex-col h-screen bg-sahara-bg overflow-hidden relative">
      {/* Search Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-6 pointer-events-none">
         <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 pointer-events-auto">
               <button onClick={() => navigate(-1)} className="p-3 bg-white card-shadow rounded-2xl text-textSecondary active:scale-95 transition-transform">
                  <ArrowLeft size={24} />
               </button>
               <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search safe zones, resources..."
                    className="w-full h-12 pl-12 pr-4 bg-white card-shadow rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
               </div>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pointer-events-auto">
               {['all', 'shelters', 'resources', 'hospitals'].map((f) => (
                 <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={cn(
                      "whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold card-shadow transition-all capitalize",
                      filter === f ? "bg-primary text-white" : "bg-white text-textSecondary"
                    )}
                 >
                    {f}
                 </button>
               ))}
            </div>
         </div>
      </div>

      {/* Offline Banner */}
      {offline && (
        <div className="absolute top-32 left-0 right-0 z-10 flex justify-center px-6">
           <div className="bg-amber-100/90 backdrop-blur-md border border-warning/30 text-amber-900 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 card-shadow">
              <WifiOff size={14} /> Offline Mode — Using Cached Safe Zones
           </div>
        </div>
      )}

      {/* Mock Map Area */}
      <div className="flex-1 bg-slate-200 relative flex items-center justify-center p-20">
         <div className="absolute inset-0 opacity-20 grayscale" style={{ 
            backgroundImage: 'radial-gradient(#1A73E8 1px, transparent 1px)', 
            backgroundSize: '24px 24px' 
         }} />
         
         {/* Sample Pins */}
         <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-1/3 left-1/4">
            <div className="bg-success text-white p-2 rounded-full card-shadow relative">
                <ShieldCheck size={20} />
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-success rotate-45" />
            </div>
         </motion.div>

         <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }} className="absolute bottom-1/3 right-1/3">
            <div className="bg-primary text-white p-2 rounded-full card-shadow relative">
                <Package size={20} />
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rotate-45" />
            </div>
         </motion.div>

         <div className="p-8 text-center opacity-30 select-none">
            <MapPin size={120} className="mx-auto mb-4" />
            <p className="font-bold text-xl uppercase tracking-widest text-slate-400">Tactical Overlay</p>
         </div>

         {/* Current Location */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
               <div className="w-12 h-12 bg-primary/20 rounded-full animate-ping" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-4 h-4 bg-primary border-2 border-white rounded-full shadow-lg" />
               </div>
            </div>
         </div>
      </div>

      {/* Bottom Sheet Card */}
      <div className="bg-white rounded-t-[40px] card-shadow px-6 pt-8 pb-10 mt-auto z-20">
         <div className="w-12 h-1.5 bg-divider rounded-full mx-auto mb-6" />
         
         <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recommended for You</h2>
            <button className="p-2 bg-primary/10 text-primary rounded-xl">
               <Navigation size={20} />
            </button>
         </div>

         <div className="space-y-4">
            {safeZones.map(zone => (
              <div key={zone.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-divider/50 hover:bg-slate-100 transition-colors">
                 <div className={cn(
                   "w-12 h-12 rounded-xl flex items-center justify-center card-shadow",
                   zone.type === 'Medical' ? "bg-red-50 text-red-500" : "bg-green-50 text-green-500"
                 )}>
                    {zone.type === 'Medical' ? <Hospital size={24} /> : <ShieldCheck size={24} />}
                 </div>
                 <div className="flex-1">
                    <h3 className="font-bold text-sm">{zone.name}</h3>
                    <p className="text-xs text-textSecondary">{zone.type} • {zone.distance}</p>
                 </div>
                 <div className="text-right">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-1 rounded-md",
                      zone.status === 'Safe' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>{zone.status}</span>
                    <p className="text-[10px] text-textSecondary mt-1">Status confirmed</p>
                 </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
