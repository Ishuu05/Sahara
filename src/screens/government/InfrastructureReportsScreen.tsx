import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, where, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeft, 
  Camera, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle,
  ChevronRight,
  Filter,
  Calendar,
  Construction
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function InfrastructureReportsScreen() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    const q = query(
      collection(db, 'infrastructureReports'), 
      where('district', '==', profile?.district || 'Global'),
      orderBy('timestamp', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setReports(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, [profile?.district]);

  const handleMarkInspected = async (id: string) => {
    try {
      await updateDoc(doc(db, 'infrastructureReports', id), {
        status: 'inspected'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredReports = reports.filter(r => r.status === filter);

  return (
    <div className="min-h-screen bg-sahara-bg">
      <header className="bg-white px-6 pt-12 pb-6 card-shadow flex items-center justify-between sticky top-0 z-20">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-bold">Structural Reports</h1>
         </div>
         <button className="p-2 bg-slate-100 rounded-full text-textSecondary">
            <Filter size={20} />
         </button>
      </header>

      {/* Filter Tabs */}
      <div className="px-6 py-4 flex gap-3 overflow-x-auto no-scrollbar">
         {['pending', 'inspected', 'resolved'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-5 py-2 rounded-xl text-xs font-bold transition-all capitalize whitespace-nowrap",
                filter === f ? "bg-primary text-white card-shadow" : "bg-white text-textSecondary border border-divider"
              )}
            >
              {f}
            </button>
         ))}
      </div>

      <main className="p-6 space-y-4">
         {filteredReports.length > 0 ? filteredReports.map((report) => (
           <div key={report.id} className="bg-white rounded-3xl card-shadow overflow-hidden border border-divider/50">
              <div className="relative h-40">
                 <img src={report.imageUrl} className="w-full h-full object-cover" alt="Damage" />
                 <div className={cn(
                   "absolute top-4 right-4 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg",
                   report.aiAssessment?.severity === 'Critical' ? "bg-critical" : "bg-orange-500"
                 )}>
                    {report.aiAssessment?.severity} RISK
                 </div>
              </div>

              <div className="p-5 space-y-4">
                 <div className="flex justify-between items-start">
                    <div>
                       <h3 className="font-bold text-lg">{report.type} Damage</h3>
                       <p className="text-xs text-textSecondary flex items-center gap-1 mt-1">
                          <MapPin size={12} /> {report.location || report.district}
                       </p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest">Est. Safe Use</p>
                       <p className="font-bold text-primary">{report.aiAssessment?.estimated_usable_months || 'N/A'} Months</p>
                    </div>
                 </div>

                 <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
                    <p className="text-xs font-bold flex items-center gap-2">
                       <Construction size={14} className="text-primary" /> Submitter Notes
                    </p>
                    <p className="text-xs text-textSecondary italic leading-relaxed">{report.description}</p>
                 </div>

                 <div className="pt-4 border-t border-divider flex gap-3">
                    <button 
                      onClick={() => handleMarkInspected(report.id)}
                      className="flex-1 h-12 bg-success/10 text-success rounded-xl font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
                    >
                       <CheckCircle2 size={16} /> Mark Inspected
                    </button>
                    <button className="h-12 px-5 bg-primary text-white rounded-xl font-bold text-xs flex items-center justify-center active:scale-95 transition-transform">
                       Dispatch
                    </button>
                 </div>
              </div>
           </div>
         )) : (
           <div className="py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-100 text-slate-300 rounded-full flex items-center justify-center mx-auto">
                 <Construction size={40} />
              </div>
              <div>
                 <h3 className="font-bold text-textPrimary">All Clear</h3>
                 <p className="text-sm text-textSecondary">No {filter} reports in this area.</p>
              </div>
           </div>
         )}
      </main>
    </div>
  );
}
