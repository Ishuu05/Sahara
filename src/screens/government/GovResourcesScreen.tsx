import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Package, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Truck, 
  AlertCircle,
  Zap,
  ChevronRight,
  TrendingUp,
  PackageCheck,
  PackagePlus,
  Loader2,
  Bot
} from 'lucide-react';
import { collection, query, onSnapshot, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { geminiService } from '../../services/geminiService';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

export default function GovResourcesScreen() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [newResource, setNewResource] = useState({
      name: '',
      quantity: 0,
      area: '',
      type: 'Food',
      status: 'Available'
  });

  useEffect(() => {
    const q = query(collection(db, 'resources'));
    const unsub = onSnapshot(q, (snap) => {
      setResources(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleAddResource = async () => {
      if (!newResource.name || !newResource.area) return;
      try {
          await addDoc(collection(db, 'resources'), {
              ...newResource,
              district: profile?.district || 'Unknown',
              timestamp: serverTimestamp()
          });
          setIsAdding(false);
          setNewResource({ name: '', quantity: 0, area: '', type: 'Food', status: 'Available' });
      } catch (err) {
          console.error(err);
      }
  };

  const markDelivered = async (id: string) => {
      try {
          await updateDoc(doc(db, 'resources', id), { status: 'Delivered', quantity: 0 });
      } catch (err) {
          console.error(err);
      }
  };

  const getAiSuggestions = async () => {
    setAiLoading(true);
    try {
        const inventory = resources.map(r => `${r.name} in ${r.area}: ${r.quantity}`).join(', ');
        const prompt = `Based on the following resource inventory: ${inventory}. Provide 3 critical redistribution suggestions for a disaster response HQ. Be specific and tactical. Return as a bulleted list.`;
        const response = await geminiService.generateResponse(prompt);
        // Extremely basic parsing for the demo
        const suggestions = response.split('\n').filter(s => s.trim().length > 10).slice(0, 3);
        setAiSuggestions(suggestions);
    } catch (err) {
        console.error(err);
        setAiSuggestions(["Prioritize water distribution to Zone B", "Relocate surplus food from Varanasi West to East", "Alert medical teams for increased supply demand"]);
    } finally {
        setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sahara-bg pb-10">
      <header className="bg-white px-6 pt-12 pb-6 card-shadow flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4">
           <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary active:scale-90 transition-transform">
              <ArrowLeft size={24} />
           </button>
           <h1 className="text-xl font-bold">Relief Inventory</h1>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center card-shadow active:scale-90 transition-transform"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="p-6 space-y-6">
        {/* AI Insight Section */}
        <section className="bg-white rounded-[2.5rem] card-shadow border border-primary/5 p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <Bot size={18} />
                    </div>
                    <span className="text-[10px] font-black text-textPrimary uppercase tracking-[0.2em]">Strategy Assistant</span>
                </div>
                <button 
                  onClick={getAiSuggestions}
                  disabled={aiLoading}
                  className="flex items-center gap-2 text-[10px] font-black text-primary uppercase bg-slate-50 px-3 py-1.5 rounded-full hover:bg-slate-100 transition-colors"
                >
                  {aiLoading ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} fill="currentColor" />}
                  Generate Logic
                </button>
            </div>

            <AnimatePresence mode="wait">
               {aiSuggestions.length > 0 ? (
                   <motion.div 
                     initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                     className="space-y-3"
                   >
                       {aiSuggestions.map((s, i) => (
                           <div key={i} className="flex gap-3 bg-slate-50/80 p-4 rounded-2xl border border-divider/50">
                               <div className="w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">
                                   {i + 1}
                               </div>
                               <p className="text-xs font-medium text-textSecondary leading-relaxed">{s.replace(/^[*•-]\s*/, '')}</p>
                           </div>
                       ))}
                   </motion.div>
               ) : (
                   <div className="text-center py-4">
                       <p className="text-xs font-medium text-textSecondary/50 italic">Tap 'Generate Logic' for AI resource redistribution pathing.</p>
                   </div>
               )}
            </AnimatePresence>
        </section>

        {/* Resources List */}
        <section className="space-y-4">
           <h3 className="text-[10px] font-black text-textSecondary uppercase tracking-[0.2em] ml-2">Current Stock</h3>
           <div className="space-y-4">
              {resources.length > 0 ? resources.map(res => (
                  <div key={res.id} className="bg-white p-5 rounded-[2.5rem] card-shadow border border-divider/40">
                      <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                              <div className={cn(
                                  "p-3 rounded-2xl",
                                  res.type === 'Food' ? "bg-green-50 text-success" : 
                                  res.type === 'Medical' ? "bg-red-50 text-critical" : "bg-blue-50 text-primary"
                              )}>
                                 {res.type === 'Food' ? <TrendingUp size={20} /> : <PackageCheck size={20} />}
                              </div>
                              <div>
                                  <h4 className="font-black text-textPrimary leading-none mb-1">{res.name}</h4>
                                  <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest flex items-center gap-1">
                                      <MapPin size={10} /> {res.area}
                                  </p>
                              </div>
                          </div>
                          <div className="text-right">
                              <p className="text-[10px] font-black text-textSecondary uppercase tracking-widest opacity-50">Quantity</p>
                              <p className="font-black text-2xl text-textPrimary leading-none">{res.quantity}</p>
                          </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                          <button 
                            onClick={() => markDelivered(res.id)}
                            disabled={res.status === 'Delivered'}
                            className={cn(
                                "flex-1 h-12 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2",
                                res.status === 'Delivered' ? "bg-slate-50 text-slate-400" : "bg-success text-white card-shadow shadow-success/10"
                            )}
                          >
                             <Truck size={16} /> {res.status === 'Delivered' ? 'DELIVERED' : 'MARK DELIVERED'}
                          </button>
                      </div>
                  </div>
              )) : (
                  <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-divider opacity-40">
                      <Package size={48} className="mx-auto mb-4" />
                      <p className="font-bold">Inventory is empty</p>
                  </div>
              )}
           </div>
        </section>
      </main>

      {/* Add Resource Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-textPrimary/40 backdrop-blur-sm flex items-end justify-center z-50 p-4">
            <motion.div 
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               className="bg-white w-full max-w-xl rounded-[3rem] p-8 shadow-2xl space-y-6"
            >
               <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-black text-textPrimary leading-none">Add Resource</h2>
                    <p className="text-xs font-bold text-textSecondary uppercase tracking-widest mt-2">{profile?.district} District</p>
                  </div>
                  <button onClick={() => setIsAdding(false)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-textSecondary">×</button>
               </div>

               <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-widest ml-2">Resource Name</label>
                    <input 
                        className="w-full h-14 px-6 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-primary/20 outline-none transition-all text-sm font-bold"
                        placeholder="e.g. Paracetamol, Wheat Packets"
                        value={newResource.name}
                        onChange={(e) => setNewResource({...newResource, name: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-textSecondary uppercase tracking-widest ml-2">Quantity</label>
                        <input 
                            type="number"
                            className="w-full h-14 px-6 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-primary/20 outline-none transition-all text-sm font-bold"
                            value={newResource.quantity}
                            onChange={(e) => setNewResource({...newResource, quantity: parseInt(e.target.value)})}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-textSecondary uppercase tracking-widest ml-2">Zone / Area</label>
                        <input 
                            className="w-full h-14 px-6 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-primary/20 outline-none transition-all text-sm font-bold"
                            placeholder="e.g. Sector 5"
                            value={newResource.area}
                            onChange={(e) => setNewResource({...newResource, area: e.target.value})}
                        />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-widest ml-2">Type</label>
                    <div className="flex gap-2">
                        {['Food', 'Medical', 'Water'].map((t) => (
                            <button
                                key={t}
                                onClick={() => setNewResource({...newResource, type: t})}
                                className={cn(
                                    "flex-1 py-3 rounded-2xl text-[10px] font-black transition-all",
                                    newResource.type === t ? "bg-primary text-white shadow-lg" : "bg-slate-100 text-textSecondary"
                                )}
                            >
                                {t.toUpperCase()}
                            </button>
                        ))}
                    </div>
                  </div>
               </div>

               <button 
                 onClick={handleAddResource}
                 className="w-full h-16 bg-primary text-white rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20"
               >
                  <PackagePlus size={24} /> Register Supplies
               </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
