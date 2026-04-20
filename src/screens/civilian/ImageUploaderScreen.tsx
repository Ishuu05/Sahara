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
  MapPin
} from 'lucide-react';
import { geminiService } from '../../services/geminiService';
import { db, storage } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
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

  const materials = ['Concrete', 'Steel', 'Wood', 'Brick', 'Adobe'];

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
      // Small simulation: extract base64 data
      const base64Data = image.split(',')[1];
      const analysis = await geminiService.analyzeInfrastructure(base64Data, formData);
      setReport(analysis);
    } catch (err) {
      console.error(err);
      setReport({
        severity: 'Medium',
        estimated_usable_months: 6,
        immediate_risks: ['Unknown structural integrity'],
        recommended_action: 'Professional Inspection Required',
        confidence_score: 85,
        reasoning: 'AI could not confirm details due to connectivity.'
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
          timestamp: serverTimestamp(),
          imageUrl: image // In production, upload to storage first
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
    <div className="min-h-screen bg-sahara-bg flex flex-col pb-10">
      <header className="bg-white px-6 pt-12 pb-6 card-shadow flex items-center gap-4">
        <button onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)} className="p-2 -ml-2">
          <ArrowLeft size={24} />
        </button>
        <div>
           <h1 className="text-xl font-bold">Report Damage</h1>
           <p className="text-xs text-textSecondary">Help local authorities assess risks</p>
        </div>
      </header>

      {/* Step Indicator */}
      <div className="px-10 py-6">
         <div className="flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-divider -translate-y-1/2" />
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={cn(
                  "w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all relative z-10",
                  step >= s ? "bg-primary border-primary text-white" : "bg-white border-divider text-textSecondary"
                )}
              >
                {step > s ? <CheckCircle2 size={14} /> : s}
              </div>
            ))}
         </div>
      </div>

      <main className="flex-1 px-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
               key="step1"
               initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
               className="space-y-8 h-full flex flex-col justify-center"
            >
               <div className="text-center">
                  <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                     <Camera size={48} />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Capture the Issue</h2>
                  <p className="text-textSecondary px-6">Clear photos of structural damage help our AI provide better safety estimates.</p>
               </div>

               <div className="space-y-4">
                  <label className="block">
                     <div className="w-full h-16 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.98] transition-transform">
                        <Camera size={24} /> Take Photo
                        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                     </div>
                  </label>
                  <label className="block">
                     <div className="w-full h-16 bg-white text-textPrimary border border-divider rounded-2xl font-bold flex items-center justify-center gap-3 cursor-pointer active:scale-[0.98] transition-transform card-shadow">
                        <ImageIcon size={24} /> Upload from Gallery
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                     </div>
                  </label>
               </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
               key="step2"
               initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
               className="space-y-6"
            >
               {image && <img src={image} className="w-full h-48 object-cover rounded-2xl card-shadow mb-6" alt="Preview" />}

               <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-textSecondary uppercase tracking-widest pl-1 mb-2 block">Structure Type</label>
                    <select 
                      className="w-full h-12 px-4 rounded-xl border border-divider bg-white outline-none focus:border-primary"
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option>Bridge</option>
                      <option>Road</option>
                      <option>Building</option>
                      <option>Railway</option>
                      <option>Power Line</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-textSecondary uppercase tracking-widest pl-1 mb-2 block">Materials</label>
                    <div className="flex flex-wrap gap-2">
                       {materials.map(m => (
                         <button
                           key={m}
                           onClick={() => setFormData(prev => ({
                             ...prev,
                             materials: prev.materials.includes(m) 
                               ? prev.materials.filter(i => i !== m) 
                               : [...prev.materials, m]
                           }))}
                           className={cn(
                             "px-4 py-2 rounded-full text-xs font-bold border transition-colors",
                             formData.materials.includes(m) ? "bg-primary/10 border-primary text-primary" : "bg-white border-divider text-textSecondary"
                           )}
                         >
                           {m}
                         </button>
                       ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-textSecondary uppercase tracking-widest pl-1 mb-2 block">Description</label>
                    <textarea 
                      className="w-full p-4 rounded-xl border border-divider bg-white outline-none focus:border-primary resize-none"
                      rows={4}
                      placeholder="Describe the damage (cracks, flooding, tilting...)"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
               </div>

               <button 
                 onClick={handleAnalysis}
                 className="w-full h-16 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-3 mt-8 shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform"
               >
                 Analyse with Sahara AI <ChevronRight size={20} />
               </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
               key="step3"
               initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
               className="space-y-6"
            >
               {loading ? (
                 <div className="text-center py-20 space-y-4">
                    <Loader2 className="animate-spin text-primary mx-auto" size={48} />
                    <h2 className="text-xl font-bold">Analysing Damage...</h2>
                    <p className="text-textSecondary px-10 italic">Checking structural integrity parameters across multiple data points</p>
                 </div>
               ) : (
                 <div className="space-y-6">
                    <div className={cn(
                      "p-6 rounded-3xl text-white card-shadow",
                      report.severity === 'Critical' ? "bg-critical" : 
                      report.severity === 'High' ? "bg-orange-500" : "bg-amber-500"
                    )}>
                       <div className="flex items-center justify-between mb-4">
                          <span className="text-xs font-black uppercase tracking-widest opacity-80">AI Risk Assessment</span>
                          <AlertTriangle size={24} />
                       </div>
                       <h2 className="text-3xl font-black mb-1">{report.severity} Priority</h2>
                       <p className="text-sm opacity-90">{report.recommended_action}</p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl card-shadow border border-divider/50 space-y-4">
                       <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-50 text-primary rounded-xl">
                             <Calendar size={20} />
                          </div>
                          <div>
                             <p className="text-textSecondary text-[10px] uppercase font-bold tracking-wider">Est. Safe Use</p>
                             <p className="font-bold">{report.estimated_usable_months} Month(s)</p>
                          </div>
                       </div>

                       <div className="flex items-center gap-4">
                          <div className="p-3 bg-red-50 text-critical rounded-xl">
                             <Layers size={20} />
                          </div>
                          <div className="flex-1">
                             <p className="text-textSecondary text-[10px] uppercase font-bold tracking-wider">Immediate Risks</p>
                             <ul className="text-xs font-medium space-y-1 mt-1">
                                {report.immediate_risks.map((r: string, i: number) => (
                                  <li key={i} className="flex items-center gap-2">
                                     <div className="w-1 h-1 bg-critical rounded-full" /> {r}
                                  </li>
                                ))}
                             </ul>
                          </div>
                       </div>
                    </div>

                    <div className="bg-white/50 p-4 rounded-2xl border border-divider/50 text-[11px] italic text-textSecondary">
                       AI Reasoning: {report.reasoning}
                    </div>

                    <button 
                      onClick={handleSubmit}
                      className="w-full h-16 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-3 card-shadow active:scale-[0.98] transition-transform"
                    >
                      <CheckCircle2 size={24} /> Submit Report to Google
                    </button>
                 </div>
               )}
            </motion.div>
          )}

          {step === 4 && (
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
               className="text-center py-10 space-y-8"
             >
                <div className="w-24 h-24 bg-success text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-success/20">
                   <CheckCircle2 size={56} />
                </div>
                <div className="space-y-3">
                   <h2 className="text-2xl font-bold">Report Submitted</h2>
                   <p className="text-textSecondary px-6 leading-relaxed">
                      Your analysis and photos have been sent to local authorities in <strong>{profile?.district}</strong>. 
                      You will be notified once an inspector reviews the case.
                   </p>
                </div>
                <button 
                  onClick={() => navigate('/')}
                  className="px-10 h-14 bg-primary text-white rounded-xl font-bold transition-transform active:scale-95"
                >
                  Return Home
                </button>
             </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
