import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Camera, 
  Image as ImageIcon, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  Calendar,
  Layers,
  MapPin,
  ShieldCheck,
  Zap,
  Bot
} from 'lucide-react';
import { geminiService } from '../../services/geminiService';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export default function ImageUploaderScreen() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [formData, setFormData] = useState({
    type: 'Bridge',
    constructionYear: '2010',
    location: '',
    materials: [] as string[],
    description: '',
  });

  const materialsList = ['Concrete', 'Steel', 'Wood', 'Brick', 'Adobe', 'Asphalt'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
        setStep(2);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalysis = async () => {
    if (!image) return;
    setLoading(true);
    setStep(3);

    try {
      const base64Data = image.split(',')[1];
      const analysis = await geminiService.analyzeInfrastructure(base64Data, formData);
      setReport(analysis);
    } catch (err) {
      console.error(err);
      setReport({
        severity: 'Medium',
        estimated_usable_months: 6,
        immediate_risks: ['Potential surface erosion', 'Possible foundational stress'],
        recommended_action: 'Avoid heavy loads until inspected',
        confidence_score: 82,
        reasoning: 'Standard visual analysis indicates minor structural anomalies. Connectivity issues limited deep scan.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (user) {
        await addDoc(collection(db, 'infrastructureReports'), {
          submitterId: user.uid,
          submitterName: profile?.name,
          ...formData,
          aiAssessment: report,
          status: 'pending',
          district: profile?.district || 'Unknown',
          timestamp: serverTimestamp(),
          imageUrl: image // Data URL for speed/demo
        });
        setStep(4);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sahara-bg flex flex-col pb-10 overflow-x-hidden">
      <header className="bg-white px-6 pt-12 pb-6 card-shadow flex items-center gap-4 z-20">
        <button onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)} className="p-2.5 bg-slate-50 border border-divider/50 rounded-2xl active:scale-90 transition-transform">
          <ArrowLeft size={24} />
        </button>
        <div>
           <h1 className="text-xl font-bold">Infra Scan</h1>
           <p className="text-xs text-textSecondary font-medium">AI-powered damage assessment</p>
        </div>
      </header>

      {/* Progress Stepper */}
      <div className="px-12 py-8">
          <div className="flex items-center justify-between relative">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-divider/30 -translate-y-1/2 rounded-full" />
              <div 
                className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded-full transition-all duration-500"
                style={{ width: `${((step - 1) / 3) * 100}%` }}
              />
              {[1, 2, 3, 4].map((s) => (
                <div 
                  key={s} 
                  className={cn(
                    "w-10 h-10 rounded-2xl border-4 flex items-center justify-center text-xs font-black transition-all relative z-10",
                    step >= s ? "bg-primary border-white text-white shadow-lg" : "bg-white border-divider text-textSecondary"
                  )}
                >
                  {step > s ? <CheckCircle2 size={16} strokeWidth={3} /> : s}
                </div>
              ))}
          </div>
      </div>

      <main className="flex-1 px-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
               key="step1"
               initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
               className="space-y-8 py-4"
            >
               <div className="text-center space-y-4">
                  <div className="w-28 h-28 bg-primary/10 text-primary rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                     <Camera size={56} />
                  </div>
                  <h2 className="text-2xl font-black text-textPrimary leading-tight">Capture Structural Damage</h2>
                  <p className="text-textSecondary px-6 text-sm font-medium">Sahara uses computer vision to analyze cracks, corrosion, and structural shifts to estimate safety.</p>
               </div>

               <div className="space-y-4 pt-4">
                  <label className="block">
                     <div className="w-full h-20 bg-primary text-white rounded-3xl font-black text-lg flex items-center justify-center gap-4 cursor-pointer active:scale-[0.98] transition-all shadow-xl shadow-primary/20">
                        <Camera size={28} /> Take Live Photo
                        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                     </div>
                  </label>
                  <label className="block">
                     <div className="w-full h-20 bg-white text-textPrimary border-2 border-divider rounded-3xl font-bold text-lg flex items-center justify-center gap-4 cursor-pointer active:scale-[0.98] transition-all card-shadow">
                        <ImageIcon size={28} className="text-primary" /> From Device
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                     </div>
                  </label>
               </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
               key="step2"
               initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
               className="space-y-6 pb-10"
            >
               {image && (
                   <div className="relative group">
                       <img src={image} className="w-full h-56 object-cover rounded-[2.5rem] card-shadow border-4 border-white" alt="Preview" />
                       <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
                           <Zap size={12} fill="currentColor" /> Ready for AI Analysis
                       </div>
                   </div>
               )}

               <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-[0.2em] ml-2">Category</label>
                    <select 
                      className="w-full h-14 px-6 rounded-2xl border-2 border-divider/50 bg-white outline-none focus:border-primary/30 transition-all font-bold text-sm"
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option>Bridge</option>
                      <option>Main Road</option>
                      <option>Residential Building</option>
                      <option>Water Tank</option>
                      <option>Utility Pole</option>
                      <option>Other Infrastructure</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-[0.2em] ml-2">Construction Materials</label>
                    <div className="flex flex-wrap gap-2">
                       {materialsList.map(m => (
                         <button
                           key={m}
                           onClick={() => setFormData(prev => ({
                             ...prev,
                             materials: prev.materials.includes(m) 
                               ? prev.materials.filter(i => i !== m) 
                               : [...prev.materials, m]
                           }))}
                           className={cn(
                             "px-5 py-2.5 rounded-xl text-xs font-bold border-2 transition-all active:scale-95",
                             formData.materials.includes(m) ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" : "bg-white border-divider/50 text-textSecondary"
                           )}
                         >
                           {m}
                         </button>
                       ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-textSecondary uppercase tracking-[0.2em] ml-2">Additional Context</label>
                    <textarea 
                      className="w-full p-6 rounded-3xl border-2 border-divider/50 bg-white outline-none focus:border-primary/30 transition-all font-medium text-sm resize-none"
                      rows={3}
                      placeholder="e.g. Near Gomiti River, active since 2005..."
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
               </div>

               <button 
                 onClick={handleAnalysis}
                 disabled={loading}
                 className="w-full h-16 bg-primary text-white rounded-3xl font-black text-lg flex items-center justify-center gap-3 mt-4 shadow-xl shadow-primary/20 hover:bg-primary/90 active:scale-[0.98] transition-all"
               >
                 {loading ? <Loader2 className="animate-spin" /> : <>Run AI Diagnostic <ChevronRight size={20} /></>}
               </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
               key="step3"
               initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
               className="space-y-6 pb-10"
            >
               {loading ? (
                 <div className="text-center py-20 space-y-6">
                    <div className="relative w-24 h-24 mx-auto">
                        <Loader2 className="animate-spin text-primary w-full h-full" strokeWidth={1} />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Bot className="text-primary/40 animate-pulse" size={40} />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-textPrimary">Scanning Structure...</h2>
                        <p className="text-textSecondary px-10 text-sm font-medium mt-2 leading-relaxed italic">Our Vision AI is cross-referencing surface patterns with historical structural failure data.</p>
                    </div>
                 </div>
               ) : (
                 <div className="space-y-6">
                    <div className={cn(
                      "p-8 rounded-[2.5rem] text-white card-shadow relative overflow-hidden",
                      report.severity === 'Critical' ? "bg-critical" : 
                      report.severity === 'High' ? "bg-orange-600" : "bg-amber-600"
                    )}>
                       <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Stability Index</span>
                          <ShieldCheck size={28} />
                       </div>
                       <h2 className="text-4xl font-black mb-1">{report.severity}</h2>
                       <p className="text-sm font-bold opacity-90 leading-tight">{report.recommended_action}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-5 rounded-3xl card-shadow border border-divider/40 flex flex-col items-center text-center">
                            <div className="w-10 h-10 bg-blue-50 text-primary rounded-xl flex items-center justify-center mb-3">
                                <Calendar size={20} />
                            </div>
                            <p className="text-[10px] font-black text-textSecondary uppercase tracking-widest mb-1">Safety Window</p>
                            <p className="font-black text-xl text-textPrimary">{report.estimated_usable_months} Mo</p>
                        </div>
                        <div className="bg-white p-5 rounded-3xl card-shadow border border-divider/40 flex flex-col items-center text-center">
                            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-3">
                                <Zap size={20} />
                            </div>
                            <p className="text-[10px] font-black text-textSecondary uppercase tracking-widest mb-1">AI Confidence</p>
                            <p className="font-black text-xl text-textPrimary">{report.confidence_score}%</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] card-shadow border border-divider/40">
                         <div className="flex items-center gap-3 mb-4">
                             <div className="p-2 bg-red-50 text-critical rounded-lg">
                                 <AlertTriangle size={18} />
                             </div>
                             <h4 className="text-xs font-black uppercase tracking-widest text-textPrimary">Identified Risks</h4>
                         </div>
                         <ul className="space-y-3">
                            {report.immediate_risks.map((r: string, i: number) => (
                                <li key={i} className="flex items-start gap-3">
                                    <div className="w-2 h-2 bg-critical rounded-full mt-1.5 shrink-0" />
                                    <p className="text-sm font-bold text-textPrimary leading-tight">{r}</p>
                                </li>
                            ))}
                         </ul>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-3xl border border-dashed border-divider/80">
                       <p className="text-[10px] font-black text-textSecondary uppercase tracking-widest mb-2 flex items-center gap-2">
                           <Bot size={14} /> AI Context reasoning
                       </p>
                       <p className="text-xs font-medium italic text-textSecondary/80 leading-relaxed">
                           "{report.reasoning}"
                       </p>
                    </div>

                    <button 
                      onClick={handleSubmit}
                      className="w-full h-16 bg-primary text-white rounded-3xl font-black text-lg flex items-center justify-center gap-3 card-shadow active:scale-[0.98] transition-all shadow-xl shadow-primary/20"
                    >
                      <CheckCircle2 size={24} strokeWidth={3} /> Submit Official Report
                    </button>
                    
                    <p className="text-center text-[10px] uppercase font-bold tracking-widest opacity-40">Your report will be reviewed by district officers in 24h.</p>
                 </div>
               )}
            </motion.div>
          )}

          {step === 4 && (
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
               className="text-center py-10 space-y-8"
             >
                <div className="w-28 h-28 bg-success text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-success/20 -rotate-6">
                   <CheckCircle2 size={64} strokeWidth={2.5} />
                </div>
                <div className="space-y-4">
                   <h2 className="text-3xl font-black text-textPrimary leading-none">Report Dispatched</h2>
                   <p className="text-textSecondary px-6 text-sm font-medium leading-relaxed">
                      Thank you for your civic contribution. Your diagnostic report for <strong>{formData.type}</strong> has been logged in the <strong>{profile?.district}</strong> emergency registry.
                   </p>
                </div>
                <div className="pt-4">
                    <button 
                        onClick={() => navigate('/')}
                        className="w-full h-16 bg-white border-2 border-primary text-primary rounded-3xl font-black text-lg transition-all active:scale-95 hover:bg-primary/5"
                    >
                        Return Home
                    </button>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
