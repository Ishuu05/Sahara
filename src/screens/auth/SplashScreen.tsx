import { motion } from 'framer-motion';
import { HeartHandshake } from 'lucide-react';

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 bg-primary flex flex-col items-center justify-center text-white p-6">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-6"
      >
        <HeartHandshake size={80} strokeWidth={1.5} />
      </motion.div>
      
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="text-4xl font-bold tracking-tight mb-2"
      >
        Sahara
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.75 }}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="text-lg font-medium mb-8"
      >
        सहारा
      </motion.p>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.85 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="text-center"
      >
        Support in every storm.
      </motion.p>
    </div>
  );
}
