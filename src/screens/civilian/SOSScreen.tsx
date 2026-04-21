import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertOctagon, 
  ArrowLeft, 
  Navigation, 
  Phone, 
  MapPin, 
  ShieldAlert,
  Loader2,
  CheckCircle2,
  Volume2,
  AlertTriangle
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export default function SOSScreen() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [isPressing, setIsPressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sosActive, setSosActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn(err)
      );
    }
  }, []);

  useEffect(() => {
    let interval: any;
    if (isPressing && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => Math.min(prev + 2, 100));
      }, 35);
    } else if (!isPressing && progress < 100) {
      setProgress(0);
    }
    
    if (progress === 100 && !sosActive) {
      handleTriggerSOS();
    }

    return () => clearInterval(interval);
  }, [isPressing, progress, sosActive]);

  const handleTriggerSOS = async () => {
    setLoading(true);
    setSosActive(true);
    try {
      if (user && location) {
        await addDoc(collection(db, 'sosAlerts'), {
          uid: user.uid,
          name: profile?.name || 'Anonymous',
          lat: location.lat,
          lng: location.lng,
          status: 'active',
          district: profile?.district || 'Unknown',
          timestamp: serverTimestamp(),
        });
      }
      
      // Attempt generic emergency call
      window.location.href = "tel:112";
      
    } catch (err) {
      console.error('SOS registration failed', err);
    } finally {
      setLoading(false);
    }
  };

  const emergencyNumbers = [
    { label: 'Police', num: '100', color: 'bg-blue-600' },
    { label: 'Medical', num: '108', color: 'bg-green-600' },
    { label: 'Fire Dept', num: '101', color: 'bg-orange-600' },
    { label: 'Women Info', num: '1091', color: 'bg-purple-600' },
  ];

  if (sosActive) {
    return (
      <div className="fixed inset-0 bg-critical flex flex-col items-center justify-center text-white px-6 z-[100]">
        <motion.div
           animate={{ scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }}
           transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
           className="mb-8"
        >
          <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-xl">
            <ShieldAlert size={80} />
          </div>
        </motion.div>
        
        <h1 className="text-5xl font-black mb-4 tracking-tighter">SOS ACTIVE</h1>
        <p className="text-center font-bold opacity-90 mb-12 max-w-xs text-lg leading-tight">
          Emergency response initiated. Your live location is shared with local HQ.
        </p>

        <div className="w-full space-y-4 max-w-sm">
           <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 flex items-center justify-between border border-white/20 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-2xl">
                    <MapPin size={24} />
                </div>
                <div className="text-sm">
                   <p className="font-black uppercase tracking-widest text-[10px] opacity-70">Live Coordinates</p>
                   <p className="font-bold text-base">{location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}</p>
                </div>
              </div>
              <Navigation size={20} className="animate-pulse" />
           </div>

           <button 
             onClick={() => setSosActive(false)}
             className="w-full h-20 bg-white text-critical rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl"
           >
             <CheckCircle2 size={24} strokeWidth={3} /> I AM SAFE NOW
           </button>
           
           <p className="text-center text-[10px] uppercase font-bold tracking-[0.2em] opacity-60">False triggers may lead to local fines</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sahara-bg flex flex-col p-6 overflow-hidden">
      <header className="flex items-center justify-between mb-2 pt-6">
        <button onClick={() => navigate(-1)} className="p-2.5 text-textSecondary bg-white rounded-2xl card-shadow border border-divider/50 active:scale-90 transition-transform">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Emergency Hub</h1>
        <button className="p-2.5 text-textSecondary bg-white rounded-2xl card-shadow border border-divider/50">
            <Volume2 size={24} />
        </button>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="text-center mb-12">
           <div className="inline-flex items-center gap-2 bg-red-50 px-4 py-2 rounded-full text-critical font-black text-[10px] uppercase tracking-widest mb-4 border border-critical/10">
               <AlertTriangle size={12} /> Priority Response
           </div>
           <h2 className="text-2xl font-black text-textPrimary leading-none mb-3">Emergency SOS</h2>
           <p className="text-textSecondary px-10 text-sm font-medium leading-relaxed">Press and hold the button for 3 seconds to send your location to emergency responders.</p>
        </div>

        <div className="relative w-80 h-80 flex items-center justify-center mb-16">
          {/* Pulsing Background */}
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-critical rounded-full"
          />

          {/* Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
             <circle
               cx="50%" cy="50%" r="42%"
               fill="none" stroke="currentColor" strokeWidth="14"
               className="text-divider opacity-10"
             />
             <motion.circle
               cx="50%" cy="50%" r="42%"
               fill="none" stroke="currentColor" strokeWidth="14"
               strokeDasharray="264"
               strokeDashoffset={264 - (progress / 100) * 264}
               strokeLinecap="round"
               className="text-critical"
             />
          </svg>

          <button
            onMouseDown={() => setIsPressing(true)}
            onMouseUp={() => setIsPressing(false)}
            onMouseLeave={() => setIsPressing(false)}
            onTouchStart={() => setIsPressing(true)}
            onTouchEnd={() => setIsPressing(false)}
            className={cn(
              "w-60 h-60 rounded-full bg-critical text-white flex flex-col items-center justify-center card-shadow z-10 transition-all active:scale-90",
              isPressing ? "bg-red-700 shadow-none scale-105" : "bg-gradient-to-br from-red-600 to-critical"
            )}
          >
            <AlertOctagon size={64} strokeWidth={2.5} className="mb-2" />
            <span className="text-5xl font-black tracking-tighter">SOS</span>
          </button>
        </div>

        {location && (
            <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center gap-2 text-textSecondary text-xs font-bold bg-white/50 backdrop-blur-sm py-2.5 px-5 rounded-2xl border border-divider/50 mb-8"
            >
                <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                <span>GPS Active: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</span>
            </motion.div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {emergencyNumbers.map((item) => (
          <a
            key={item.label}
            href={`tel:${item.num}`}
            className="bg-white p-4 rounded-3xl card-shadow border border-divider/40 flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className={cn("p-2.5 rounded-xl text-white shadow-sm", item.color)}>
              <Phone size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-black text-textSecondary opacity-50 tracking-wider mb-0.5">{item.label}</p>
              <p className="font-black text-xl leading-none text-textPrimary">{item.num}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
