import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  ShieldCheck, 
  Hospital,
  Search,
  WifiOff,
} from 'lucide-react';
import { cn } from '../../lib/utils';

// Fix for default Leaflet icon markers
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper to center map
function RecenterButton({ center }: { center: [number, number] }) {
  const map = useMap();
  return (
    <button 
      onClick={() => map.flyTo(center, 15)}
      className="absolute bottom-6 right-6 z-[1000] p-3 bg-primary text-white rounded-2xl shadow-xl active:scale-95 transition-all"
    >
      <Navigation size={24} />
    </button>
  );
}

export default function MapScreen() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [offline, setOffline] = useState(!navigator.onLine);
  
  // Center: Varanasi, India
  const center: [number, number] = [25.3176, 82.9739];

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
    { id: 1, name: 'Sankat Mochan Temple', type: 'Shelter', distance: '1.2 km', status: 'Safe', coords: [25.3000, 82.9900] as [number, number] },
    { id: 2, name: 'District Sports Complex', type: 'Evacuation Center', distance: '2.8 km', status: 'Full', coords: [25.3300, 82.9600] as [number, number] },
    { id: 3, name: 'City Hospital Wing B', type: 'Medical', distance: '0.8 km', status: 'Safe', coords: [25.3150, 82.9800] as [number, number] },
  ];

  return (
    <div className="flex flex-col h-screen bg-sahara-bg overflow-hidden relative">
      {/* Search Header */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-6 pointer-events-none">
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
        <div className="absolute top-32 left-0 right-0 z-[1000] flex justify-center px-6">
           <div className="bg-amber-100/90 backdrop-blur-md border border-warning/30 text-amber-900 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 card-shadow">
              <WifiOff size={14} /> Offline Mode — Using Cached Safe Zones
           </div>
        </div>
      )}

      {/* Real Map Area (OpenStreetMap) */}
      <div className="flex-1 relative z-0">
         <MapContainer 
            center={center} 
            zoom={13} 
            scrollWheelZoom={true} 
            className="w-full h-full"
            zoomControl={false}
         >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {safeZones.map(zone => (
              <Marker key={zone.id} position={zone.coords}>
                 <Popup>
                    <div className="p-1">
                       <h4 className="font-bold text-sm">{zone.name}</h4>
                       <p className="text-xs text-slate-500">{zone.type}</p>
                       <div className={cn(
                         "mt-2 px-2 py-0.5 rounded text-[10px] font-bold text-center",
                         zone.status === 'Safe' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                       )}>
                         {zone.status === 'Safe' ? 'SAFE FOR ENTRY' : 'ZONE OVERCROWDED'}
                       </div>
                    </div>
                 </Popup>
              </Marker>
            ))}

            <RecenterButton center={center} />
         </MapContainer>

         {/* Current Location UI Overlay (Tactical pulse) */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1001] pointer-events-none">
            <div className="relative">
               <div className="w-12 h-12 bg-primary/20 rounded-full animate-ping" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-4 h-4 bg-primary border-2 border-white rounded-full shadow-lg" />
               </div>
            </div>
         </div>
      </div>

      {/* Bottom Sheet Card */}
      <div className="bg-white rounded-t-[40px] card-shadow px-6 pt-8 pb-10 mt-auto z-[1002]">
         <div className="w-12 h-1.5 bg-divider rounded-full mx-auto mb-6" />
         
         <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recommended for You</h2>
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
