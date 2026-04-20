import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Bot, ShieldCheck, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const slides = [
  {
    title: "Always Know Where to Go",
    body: "Real-time safe routes even when the internet is down.",
    icon: MapPin,
    color: "bg-blue-500"
  },
  {
    title: "Help at Your Fingertips",
    body: "Ask anything about the disaster. Get answers instantly, in your language.",
    icon: Bot,
    color: "bg-purple-500"
  },
  {
    title: "Government & Citizens, Together",
    body: "A unified system so help reaches you faster.",
    icon: ShieldCheck,
    color: "bg-success"
  }
];

export default function OnboardingScreen() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      localStorage.setItem('saharaHasOnboarded', 'true');
      navigate('/login');
    }
  };

  const activeSlide = slides[current];

  return (
    <div className="h-screen bg-sahara-bg flex flex-col p-8 transition-colors">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className={cn("w-32 h-32 rounded-[40px] flex items-center justify-center text-white card-shadow", activeSlide.color)}
          >
            <activeSlide.icon size={64} />
          </motion.div>
        </AnimatePresence>

        <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-textPrimary leading-tight">{activeSlide.title}</h2>
              <p className="mt-4 text-textSecondary text-lg px-4">{activeSlide.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex justify-center gap-2">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "h-2 rounded-full transition-all duration-300", 
                i === current ? "w-8 bg-primary" : "w-2 bg-divider"
              )} 
            />
          ))}
        </div>
        
        <button
          onClick={handleNext}
          className="w-full h-16 bg-primary text-white rounded-2xl font-bold text-xl flex items-center justify-center gap-3 active:scale-95 transition-transform"
        >
          {current === slides.length - 1 ? "Get Started" : "Next"} <ChevronRight />
        </button>
      </div>
    </div>
  );
}

// Utility class helper to ensure CN is available if needed, though here I use the one from lib/utils if possible
import { cn } from '../../lib/utils';
