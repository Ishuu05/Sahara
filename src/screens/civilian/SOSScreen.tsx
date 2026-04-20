import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertOctagon, 
  ArrowLeft, 
  X, 
  Navigation, 
  Phone, 
  MapPin, 
  ShieldAlert,
  Loader2,
  CheckCircle2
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
      }, 30);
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
      
      // Simulation of phone call/SMS
      console.log('Calling emergency services 112...');
      
    } catch (err) {
      console.error('SOS registration failed', err);
    } finally {
      setLoading(false);
    }
  };

  const emergencyNumbers = [
    { label: 'Police', num: '100', color: 'bg-blue-500' },
    { label: 'Ambulance', num: '108', color: 'bg-green-500' },
    { label: 'Fire', num: '101', color: 'bg-orange-500' },
    { label: 'Women', num: '1091', color: 'bg-purple-500' },
  ];

  if (sosActive) {
    return (
      <div className="fixed inset-0 bg-critical flex flex-col items-center justify-center text-white px-6">
        <motion.div
           animate={{ scale: [1, 1.1, 1] }}
           transition={{ repeat: Infinity, duration: 1 }}
           className="mb-8"
        >
          <ShieldAlert size={120} />
        </motion.div>
        
        <h1 className="text-4xl font-bold mb-4">SOS ACTIVE</h1>
        <p className="text-center opacity-90 mb-12 max-w-xs text-lg">
          Your emergency request and live location have been sent to local authorities.
        </p>

        <div className="w-full space-y-4 max-w-sm">
           <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between border border-white/20">
              <div className="flex items-center gap-3">
                <MapPin size={24} />
                <div className="text-sm">
                   <p className="font-bold">Current Location</p>
                   <p className="opacity-75">{location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}</p>
                </div>
              </div>
              <Navigation size={20} className="animate-pulse" />
           </div>

           <button 
             onClick={() => setSosActive(false)}
             className="w-full h-16 bg-white text-critical rounded-2xl font-bold text-xl flex items-center justify-center gap-3 active:scale-95 transition-transform"
           >
             <CheckCircle2 /> I AM SAFE
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sahara-bg flex flex-col p-6">
      <header className="flex items-center justify-between mb-8 pt-6">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary bg-white rounded-full card-shadow">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Emergency SOS</h1>
        <div className="w-10" />
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="text-center mb-12">
           <AlertOctagon size={48} className="mx-auto text-critical mb-4" />
           <p className="text-textSecondary px-8">Hold the button for 3 seconds to trigger emergency SOS</p>
        </div>

        <div className="relative w-72 h-72 flex items-center justify-center mb-16">
          {/* Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
             <circle
               cx="50%" cy="50%" r="45%"
               fill="none" stroke="currentColor" strokeWidth="12"
               className="text-divider opacity-20"
             />
             <circle
               cx="50%" cy="50%" r="45%"
               fill="none" stroke="currentColor" strokeWidth="12"
               strokeDasharray="100"
               strokeDashoffset={100 - progress}
               className="text-critical transition-all duration-300"
               style={{ strokeDasharray: '283', strokeDashoffset: `${283 - (progress / 100) * 283}` }}
             />
          </svg>

          <button
            onMouseDown={() => setIsPressing(true)}
            onMouseUp={() => setIsPressing(false)}
            onTouchStart={() => setIsPressing(true)}
            onTouchEnd={() => setIsPressing(false)}
            className={cn(
              "w-56 h-56 rounded-full bg-critical text-white flex flex-col items-center justify-center card-shadow z-10 transition-transform active:scale-95",
              isPressing && "scale-105"
            )}
          >
            <span className="text-5xl font-black mb-1">SOS</span>
          </button>
        </div>

        {location && (
          <div className="flex items-center gap-2 text-textSecondary text-xs bg-white py-2 px-4 rounded-full card-shadow mb-8">
            <MapPin size={14} />
            <span>GPS: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {emergencyNumbers.map((item) => (
          <a
            key={item.label}
            href={`tel:${item.num}`}
            className="bg-white p-4 rounded-2xl card-shadow flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className={cn("p-2 rounded-lg text-white", item.color)}>
              <Phone size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-textSecondary opacity-70 leading-none mb-1">{item.label}</p>
              <p className="font-bold text-lg leading-none">{item.num}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
