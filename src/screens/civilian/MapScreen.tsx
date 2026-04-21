import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  ShieldCheck, 
  Hospital,
  Search,
  WifiOff,
  Share2,
  CheckCircle2,
  LocateFixed,
  Info,
  Clock,
  Navigation2,
  Loader2,
  SearchX
} from 'lucide-react';
import { cn } from '../../lib/utils';

// Fix for default Leaflet icon markers using CDNs
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons
const userIcon = L.divIcon({
  className: 'user-location-marker',
  html: `<div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 bg-blue-500/30 rounded-full animate-ping"></div>
          <div class="relative w-4 h-4 bg-blue-600 border-2 border-white rounded-full shadow-lg"></div>
        </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const createColoredIcon = (color: string) => L.divIcon({
  className: 'custom-marker',
  html: `<div class="p-2 bg-${color}-500 rounded-lg shadow-lg border-2 border-white text-white">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1-1z"/></svg>
        </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const hospitalIcon = createColoredIcon('red');
const shelterIcon = createColoredIcon('green');
const resourceIcon = createColoredIcon('blue');

// Haversine Formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Fallback Data
const FALLBACK_ZONES = [
  { id: 'f1', name: 'Lilavati Hospital', city: 'Mumbai', type: 'Hospital', coords: [19.0524, 72.8258] as [number, number] },
  { id: 'f2', name: 'KEM Hospital', city: 'Mumbai', type: 'Hospital', coords: [18.9956, 72.8427] as [number, number] },
  { id: 'f3', name: 'AIIMS Delhi', city: 'Delhi', type: 'Hospital', coords: [28.5672, 77.2100] as [number, number] },
  { id: 'f4', name: 'Safdarjung Hospital', city: 'Delhi', type: 'Hospital', coords: [28.5679, 77.2090] as [number, number] },
  { id: 'f5', name: 'Apollo Hospital', city: 'Chennai', type: 'Hospital', coords: [13.0569, 80.2425] as [number, number] },
  { id: 'f6', name: 'NIMHANS', city: 'Bangalore', type: 'Hospital', coords: [12.9398, 77.5956] as [number, number] },
  { id: 'f7', name: 'SSKM Hospital', city: 'Kolkata', type: 'Hospital', coords: [22.5354, 88.3401] as [number, number] },
  { id: 'f8', name: 'Relief Camp — Bandra', city: 'Mumbai', type: 'Shelter', coords: [19.0596, 72.8295] as [number, number] },
  { id: 'f9', name: 'Civil Defence HQ', city: 'Delhi', type: 'Shelter', coords: [28.6139, 77.2090] as [number, number] },
  { id: 'f10', name: 'Red Cross Shelter', city: 'Chennai', type: 'Shelter', coords: [13.0827, 80.2707] as [number, number] }
];

function MapUpdater({ center, zoom }: { center: [number, number], zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom || map.getZoom());
  }, [center, zoom, map]);
  return null;
}

export default function MapScreen() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(true);
  const [layers, setLayers] = useState({ shelters: true, hospitals: true, resources: true });
  const [selectedZone, setSelectedZone] = useState<any>(null);
  const [route, setRoute] = useState<[number, number][]>([]);
  const [isSharing, setIsSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const shareTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Default center: Varanasi, India
  const defaultCenter: [number, number] = [25.3176, 82.9739];

  useEffect(() => {
    // Initial fake loading for skeleton effect
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleGetLocation = () => {
    setShowPermissionPrompt(false);
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation([position.coords.latitude, position.coords.longitude]);
        setLocationError(null);
      },
      (error) => {
        console.error(error);
        setLocationError("Location access denied. Please enable location services or search manually.");
      }
    );
  };

  const toggleLocationSharing = useCallback(async () => {
    if (isSharing) {
      setIsSharing(false);
      if (shareTimerRef.current) clearInterval(shareTimerRef.current);
      return;
    }

    if (!user || !userLocation) {
        if (!userLocation) handleGetLocation();
        return;
    }

    const share = async () => {
      try {
        await setDoc(doc(db, 'civilianLocations', user.uid), {
          uid: user.uid,
          name: profile?.name || user.email,
          coords: userLocation,
          timestamp: serverTimestamp()
        });
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      } catch (err) {
        console.error("Error sharing location:", err);
      }
    };

    setIsSharing(true);
    await share();
    shareTimerRef.current = setInterval(share, 60000);
  }, [isSharing, user, userLocation, profile]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current) clearInterval(shareTimerRef.current);
    };
  }, []);

  const processedZones = FALLBACK_ZONES.map(zone => {
    const dist = userLocation ? calculateDistance(userLocation[0], userLocation[1], zone.coords[0], zone.coords[1]) : 0;
    return {
      ...zone,
      distance: dist,
      walkingTime: Math.round(dist / 5 * 60) // in minutes
    };
  }).sort((a, b) => a.distance - b.distance);

  const nearestZones = userLocation ? processedZones.slice(0, 3) : [];

  const handleNavigate = (zone: any) => {
    if (!userLocation) return;
    setSelectedZone(zone);
    setRoute([userLocation, zone.coords]);
  };

  if (loading) {
      return (
          <div className="h-screen bg-sahara-bg animate-pulse flex flex-col">
              <div className="h-24 bg-white" />
              <div className="flex-1 bg-slate-200" />
              <div className="h-48 bg-white rounded-t-[40px]" />
          </div>
      );
  }

  return (
    <div className="flex flex-col h-screen bg-sahara-bg overflow-hidden relative">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-[1001] p-4 flex flex-col gap-3 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <button onClick={() => navigate(-1)} className="p-3 bg-white card-shadow rounded-2xl text-textSecondary active:scale-95 transition-transform">
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1 relative font-sans">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary" size={18} />
            <input 
              type="text" 
              placeholder="Search city or hospital..."
              className="w-full h-12 pl-12 pr-4 bg-white card-shadow rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            />
          </div>
          <button 
            onClick={toggleLocationSharing}
            className={cn(
              "p-3 rounded-2xl card-shadow transition-all relative overflow-hidden",
              isSharing ? "bg-green-500 text-white" : "bg-white text-primary"
            )}
          >
            <Share2 size={24} />
          </button>
        </div>

        {/* Layer Toggles */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pointer-events-auto pb-1">
          <button 
            onClick={() => setLayers({...layers, shelters: !layers.shelters})}
            className={cn("px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider card-shadow transition-all border-2", layers.shelters ? "bg-green-500 border-green-500 text-white" : "bg-white border-transparent text-textSecondary")}
          >
            Shelters
          </button>
          <button 
            onClick={() => setLayers({...layers, hospitals: !layers.hospitals})}
            className={cn("px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider card-shadow transition-all border-2", layers.hospitals ? "bg-red-500 border-red-500 text-white" : "bg-white border-transparent text-textSecondary")}
          >
            Hospitals
          </button>
          <button 
            onClick={() => setLayers({...layers, resources: !layers.resources})}
            className={cn("px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider card-shadow transition-all border-2", layers.resources ? "bg-blue-500 border-blue-500 text-white" : "bg-white border-transparent text-textSecondary")}
          >
            Resources
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showPermissionPrompt && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="absolute top-36 left-0 right-0 z-[1001] px-4"
          >
            <div className="bg-white p-4 rounded-3xl card-shadow border border-primary/20 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-xl">
                  <LocateFixed size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold">Location Access</h4>
                  <p className="text-[10px] text-textSecondary">Needed to find the nearest rescue centers.</p>
                </div>
              </div>
              <button 
                onClick={handleGetLocation}
                className="bg-primary text-white px-4 py-2 rounded-xl text-[10px] font-bold"
              >
                Allow
              </button>
            </div>
          </motion.div>
        )}

        {shareSuccess && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-44 left-1/2 -translate-x-1/2 z-[1002]"
          >
            <div className="bg-green-500 text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg whitespace-nowrap">
              <CheckCircle2 size={14} /> Shared with Authorities
            </div>
          </motion.div>
        )}

        {locationError && (
          <motion.div className="absolute top-44 left-0 right-0 z-[1001] px-4 text-center">
            <div className="bg-red-50 text-red-600 p-3 rounded-2xl text-xs font-medium border border-red-100 items-center justify-center flex flex-col gap-2">
              <span className="italic">{locationError}</span>
              <button onClick={() => setLocationError(null)} className="underline font-bold">Close</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 relative z-0">
        <MapContainer 
          center={defaultCenter} 
          zoom={12} 
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapUpdater center={userLocation || defaultCenter} />

          {userLocation && (
            <Marker position={userLocation} icon={userIcon}>
              <Popup>You are here</Popup>
            </Marker>
          )}

          {FALLBACK_ZONES.map(zone => {
            if (zone.type === 'Hospital' && !layers.hospitals) return null;
            if (zone.type === 'Shelter' && !layers.shelters) return null;
            
            return (
              <Marker 
                key={zone.id} 
                position={zone.coords} 
                icon={zone.type === 'Hospital' ? hospitalIcon : shelterIcon}
              >
                <Popup>
                  <div className="p-1 min-w-[120px]">
                    <h4 className="font-bold text-sm">{zone.name}</h4>
                    <p className="text-[10px] text-textSecondary uppercase tracking-widest mb-2">{zone.city}</p>
                    <button 
                      onClick={() => handleNavigate(zone)}
                      className="w-full bg-primary text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <Navigation2 size={12} /> Directions
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {route.length > 0 && (
            <Polyline positions={route} color="#3b82f6" weight={4} dashArray="10, 10" />
          )}
        </MapContainer>
      </div>

      <div className="bg-white rounded-t-[40px] card-shadow px-6 pt-6 pb-8 z-[1001] relative -mt-10 max-h-[50%] overflow-hidden flex flex-col">
        <div className="w-12 h-1.5 bg-divider rounded-full mx-auto mb-6 shrink-0" />
        
        {selectedZone ? (
          <div className="space-y-4 overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{selectedZone.name}</h2>
                <p className="text-xs text-textSecondary flex items-center gap-1">
                  <Navigation2 size={12} /> {selectedZone.distance.toFixed(1)} km away
                </p>
              </div>
              <button 
                onClick={() => {setSelectedZone(null); setRoute([]);}}
                className="text-xs font-bold text-textSecondary underline"
              >
                Reset
              </button>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
              <h3 className="text-xs font-bold text-blue-900 mb-2 flex items-center gap-2">
                <Info size={14} /> Step-by-Step Directions
              </h3>
              <div className="space-y-2 text-xs text-blue-800 font-medium">
                <p>1. Head North towards the main hospital road.</p>
                <p>2. Keep following the marked blue emergency lanes.</p>
                <p>3. Destination {selectedZone.name} is ahead.</p>
              </div>
            </div>
            
            <button 
              onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedZone.coords[0]},${selectedZone.coords[1]}`, '_blank')}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold card-shadow active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
            >
              <Navigation size={20} /> Open Device GPS
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h2 className="text-lg font-bold">Nearest Assistance</h2>
              <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded font-black uppercase tracking-tighter">LIVE FEED</span>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-4">
              {userLocation ? (
                nearestZones.length > 0 ? nearestZones.map(zone => (
                  <div key={zone.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-divider/50 hover:bg-slate-100 transition-colors">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center card-shadow",
                      zone.type === 'Hospital' ? "bg-red-50 text-red-500" : "bg-green-50 text-green-500"
                    )}>
                      {zone.type === 'Hospital' ? <Hospital size={24} /> : <ShieldCheck size={24} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm truncate">{zone.name}</h3>
                      <div className="flex items-center gap-2 text-[10px] text-textSecondary mt-1">
                        <span className="flex items-center gap-1"><MapPin size={10} /> {zone.distance.toFixed(1)} km</span>
                        <span className="flex items-center gap-1 font-bold"><Clock size={10} /> ~{zone.walkingTime} min</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleNavigate(zone)}
                      className="bg-white border border-divider p-2.5 rounded-xl text-primary active:bg-primary active:text-white transition-all shadow-sm"
                    >
                      <Navigation2 size={20} />
                    </button>
                  </div>
                )) : (
                  <div className="text-center py-10 opacity-50">
                    <SearchX size={48} className="mx-auto mb-2" />
                    <p className="text-xs font-bold">No zones found nearby</p>
                  </div>
                )
              ) : (
                <div className="text-center py-10 bg-slate-100 rounded-3xl border-2 border-dashed border-divider">
                  <LocateFixed size={40} className="mx-auto mb-3 text-textSecondary opacity-30" />
                  <p className="text-xs text-textSecondary font-medium px-10">Enable location to find the nearest emergency shelters and aid centers.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .user-location-marker { background: none; border: none; }
        .custom-marker { background: none; border: none; }
        .leaflet-container { font-family: inherit; }
      `}</style>
    </div>
  );
}
